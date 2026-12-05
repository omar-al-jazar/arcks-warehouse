"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { parseInput } from "@/lib/validation";
import { reserveSchema } from "@/lib/schemas/rent";
import {
  availabilityFor,
  getPublicBusinessWhatsapp,
  getPublicGear,
  resolveDeliveryFee,
} from "@/lib/rent/catalog";
import { addDays, HOLD_MINUTES, rentalDays, riyadhToday } from "@/lib/rent/dates";
import {
  isRentLocale,
  localizeReserveFormError,
  reserveErrors,
  type RentLocale,
} from "@/lib/rent/i18n";
import { saveCart, saveLastHold } from "@/lib/rent/cart";
import { quoteCart } from "@/lib/rent/cart-rules";
import { allowIp, allowPhone, clientIp } from "@/lib/rent/rate-limit";
import { holdRequestText, whatsappLink } from "@/lib/rent/whatsapp";

export type ReserveState = {
  error?: string;
  heldUntil?: string;
  whatsappUrl?: string;
};

export async function reserveGear(_prev: ReserveState, formData: FormData): Promise<ReserveState> {
  const localeRaw = formData.get("locale");
  const localeHint: RentLocale =
    typeof localeRaw === "string" && isRentLocale(localeRaw) ? localeRaw : "ar";

  // Object.fromEntries keeps one value per name; the cart sends one `barcode` field per piece.
  const parsed = parseInput(reserveSchema, {
    ...Object.fromEntries(formData),
    barcodes: formData.getAll("barcode"),
  });
  if (!parsed.ok) return { error: localizeReserveFormError(parsed.error, localeHint) };

  const locale: RentLocale = isRentLocale(parsed.data.locale) ? parsed.data.locale : "ar";
  const err = reserveErrors[locale];

  const ip = await clientIp();
  if (!allowIp(ip)) return { error: err.rateIp };
  if (!(await allowPhone(parsed.data.phone))) return { error: err.ratePhone };

  const gears = await Promise.all(parsed.data.barcodes.map((code) => getPublicGear(code)));
  if (gears.some((gear) => !gear)) return { error: err.missing };
  const pieces = gears.filter((gear) => gear != null);
  if (pieces.some((gear) => gear.status === "maintenance")) return { error: err.maintenance };

  const today = riyadhToday();
  if (parsed.data.start < today) return { error: err.past };

  const days = rentalDays(parsed.data.start, parsed.data.end);
  if (days < 1) return { error: err.returnAfter };

  const [strips, businessWhatsapp, delivery] = await Promise.all([
    Promise.all(pieces.map((gear) => availabilityFor(gear))),
    getPublicBusinessWhatsapp(),
    resolveDeliveryFee(
      parsed.data.fulfilment === "delivery" ? parsed.data.deliveryZone : undefined
    ),
  ]);
  const wanted = Array.from({ length: days }, (_, index) => addDays(parsed.data.start, index));
  for (const { days: strip } of strips) {
    const outside = wanted.some((day) => !strip.some((entry) => entry.date === day));
    const blocked = wanted.some((day) => strip.find((entry) => entry.date === day)?.booked);
    if (outside || blocked) return { error: err.taken };
  }

  if (parsed.data.fulfilment === "delivery" && delivery.zoneId == null) {
    return { error: err.zone };
  }

  const admin = createAdminClient();
  const now = new Date();
  await admin
    .from("bookings")
    .update({ status: "cancelled" })
    .in(
      "equipment_id",
      pieces.map((gear) => gear.id)
    )
    .eq("status", "held")
    .lte("held_until", now.toISOString());

  // One row per piece, one insert: Postgres holds all of them or none (the overlap constraint fails the whole statement).
  // Price from stored day rates and the zone fee only; the delivery fee is charged once, on the first piece.
  const heldUntil = new Date(now.getTime() + HOLD_MINUTES * 60 * 1000);
  const { rows } = quoteCart(days, pieces.map((gear) => gear.dayRateSar), parsed.data.fulfilment, delivery.feeSar);
  const orderRef = crypto.randomUUID();
  const { error } = await admin.from("bookings").insert(
    pieces.map((gear, index) => {
      const priced = rows[index];
      return {
        equipment_id: gear.id,
        start_date: parsed.data.start,
        end_date: parsed.data.end,
        fulfilment: parsed.data.fulfilment,
        status: "held" as const,
        held_until: heldUntil.toISOString(),
        customer_name: parsed.data.name,
        customer_phone: parsed.data.phone,
        day_rate_sar: gear.dayRateSar,
        delivery_fee_sar: priced.fee,
        delivery_zone_id: parsed.data.fulfilment === "delivery" ? delivery.zoneId : null,
        vat_sar: priced.vat,
        total_sar: priced.total,
        order_ref: orderRef,
      };
    })
  );

  if (error) {
    if (error.code === "23P01") return { error: err.race };
    console.error("[rent]", error);
    return { error: err.save };
  }

  for (const gear of pieces) revalidatePath(`/rent/${gear.barcode}`);
  revalidatePath("/rent", "layout");
  revalidatePath("/owner/bookings");
  const text = holdRequestText(
    {
      customerName: parsed.data.name,
      items: pieces.map((gear) => ({ name: gear.name, barcode: gear.barcode })),
      start: parsed.data.start,
      end: parsed.data.end,
    },
    locale
  );
  const result = {
    heldUntil: heldUntil.toISOString(),
    whatsappUrl: businessWhatsapp ? whatsappLink(businessWhatsapp, text) : undefined,
  };
  if (parsed.data.fromCart) {
    await saveLastHold(result);
    await saveCart([]);
  }
  return result;
}
