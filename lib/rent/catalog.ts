import "server-only";
import { HIDDEN_PHOTOS, HOSTED_PHOTOS } from "./hosted-photos";

import { isProductPhoto } from "@/lib/photo-url";
import { createAdminClient } from "@/lib/supabase/server";
import type { EquipmentCategory, EquipmentStatus, GearSpec, KitContentItem } from "@/lib/supabase/types";
import { eachDay, rentalDays, riyadhToday, STRIP_DAYS } from "@/lib/rent/dates";
import { stockBlocks, stockStateOn, type OpenCheckout, type StockBooking } from "@/lib/rent/stock";

export type PublicGear = {
  id: number;
  barcode: string;
  name: string;
  category: EquipmentCategory;
  description: string | null;
  imageUrl: string | null;
  status: EquipmentStatus;
  dayRateSar: number | null;
  kitContents: KitContentItem[];
  /** Arabic line for the kit page (`public_description`). */
  descriptionAr: string | null;
  specs: GearSpec[];
};

const GEAR_COLUMNS = "id, barcode, name, category, description, image_url, status, day_rate_sar, kit_contents, public_description, specs";

export async function listPublicGear(): Promise<PublicGear[]> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("equipment").select(GEAR_COLUMNS).order("name");
  if (error) throw error;
  return (data ?? []).map(toPublicGear);
}

export async function getPublicGear(barcode: string): Promise<PublicGear | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("equipment").select(GEAR_COLUMNS).eq("barcode", barcode).maybeSingle();
  if (error) throw error;
  return data ? toPublicGear(data) : null;
}

/**
 * The house-wide Riyadh delivery fee, or null until the owner sets one.
 * Prefer per-zone fees from `listPublicDeliveryZones` when the customer picks a zone.
 */
export async function getPublicDeliveryFee(): Promise<number | null> {
  const admin = createAdminClient();
  const { data, error } = await admin.from("rental_settings").select("delivery_fee_sar").eq("id", true).maybeSingle();
  if (error) throw error;
  return toSar(data?.delivery_fee_sar);
}

export type PublicDeliveryZone = {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  feeSar: number | null;
};

/** Active Riyadh zones for the public kit form. Service role — no anon policy. */
export async function listPublicDeliveryZones(): Promise<PublicDeliveryZone[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("delivery_zones")
    .select("id, slug, name_en, name_ar, fee_sar")
    .eq("active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    nameEn: row.name_en,
    nameAr: row.name_ar,
    feeSar: toSar(row.fee_sar),
  }));
}

/** Resolve the fee for a zone, falling back to the house fee when the zone fee is unset. */
export async function resolveDeliveryFee(zoneSlug: string | null | undefined): Promise<{
  zoneId: number | null;
  feeSar: number | null;
}> {
  if (!zoneSlug) {
    return { zoneId: null, feeSar: await getPublicDeliveryFee() };
  }
  const admin = createAdminClient();
  const [{ data: zone, error: zoneError }, fallback] = await Promise.all([
    admin
      .from("delivery_zones")
      .select("id, fee_sar")
      .eq("slug", zoneSlug)
      .eq("active", true)
      .maybeSingle(),
    getPublicDeliveryFee(),
  ]);
  if (zoneError) throw zoneError;
  if (!zone) return { zoneId: null, feeSar: fallback };
  const zoneFee = toSar(zone.fee_sar);
  return { zoneId: zone.id, feeSar: zoneFee ?? fallback };
}

/**
 * Business WhatsApp digits (9665…), or null until the owner sets one.
 * Public reserve builds wa.me from this only — never from the customer phone.
 */
export async function getPublicBusinessWhatsapp(): Promise<string | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("rental_settings")
    .select("business_whatsapp")
    .eq("id", true)
    .maybeSingle();
  if (error) throw error;
  return data?.business_whatsapp ?? null;
}

export async function availabilityFor(gear: PublicGear, now = new Date()) {
  const today = riyadhToday(now);
  const blocks = await blocksFor(gear, now);
  const days = eachDay(today, STRIP_DAYS).map((date) => ({
    date,
    booked: stockStateOn(date, blocks) !== "free",
  }));
  const free = days.filter((day) => !day.booked).length;
  return { today, days, free, total: days.length };
}

/** True when nothing blocks the piece from `start` up to (not including) `end`. Any date range, not just the strip. */
export async function isFreeBetween(gear: PublicGear, start: string, end: string, now = new Date()) {
  const blocks = await blocksFor(gear, now);
  return eachDay(start, rentalDays(start, end)).every((date) => stockStateOn(date, blocks) === "free");
}

/** Same blocking rule as Owner → Calendar (`stockBlocks`). */
async function blocksFor(gear: PublicGear, now: Date) {
  const admin = createAdminClient();
  const [checkouts, bookings] = await Promise.all([
    admin
      .from("checkout_items")
      .select("checked_out_at, returned_at, checkout_orders(due_date)")
      .eq("equipment_id", gear.id)
      .is("returned_at", null),
    admin
      .from("bookings")
      .select("start_date, end_date, status, held_until")
      .eq("equipment_id", gear.id)
      .in("status", ["held", "confirmed", "out"]),
  ]);

  if (checkouts.error) throw checkouts.error;
  if (bookings.error) throw bookings.error;

  const openCheckouts: OpenCheckout[] = (checkouts.data ?? []).map((item) => {
    const order = item.checkout_orders as { due_date: string } | { due_date: string }[] | null;
    const due = Array.isArray(order) ? order[0]?.due_date : order?.due_date;
    return { checked_out_at: item.checked_out_at, due_date: due ?? null };
  });

  return stockBlocks(gear, openCheckouts, (bookings.data ?? []) as StockBooking[], now);
}

function toPublicGear(row: {
  id: number;
  barcode: string;
  name: string;
  category: EquipmentCategory;
  description: string | null;
  image_url: string | null;
  status: EquipmentStatus;
  day_rate_sar: number | string | null;
  kit_contents: unknown;
  public_description: string | null;
  specs: unknown;
}): PublicGear {
  return {
    id: row.id,
    barcode: row.barcode,
    name: row.name,
    category: row.category,
    description: row.description,
    // Hide old junk stock URLs so the card shows its no-photo state instead.
    // Our hosted copy first (never breaks); else the stored vendor URL over https, the only scheme the CSP allows.
    imageUrl: HIDDEN_PHOTOS.has(row.barcode)
      ? null
      : (HOSTED_PHOTOS[row.barcode] ??
        (isProductPhoto(row.image_url) ? row.image_url.replace(/^http:\/\//, "https://") : null)),
    status: row.status,
    dayRateSar: toSar(row.day_rate_sar),
    kitContents: toKitContents(row.kit_contents),
    descriptionAr: row.public_description,
    specs: toSpecs(row.specs),
  };
}

/** One card per name. A photo and a free unit win. Highest day rate leads. */
export function presentPublicGear(items: PublicGear[]) {
  const grouped = new Map<string, { item: PublicGear; count: number }>();
  for (const item of items) {
    const key = item.name.trim().toLowerCase();
    const existing = grouped.get(key);
    if (!existing) {
      grouped.set(key, { item, count: 1 });
      continue;
    }
    existing.count += 1;
    if (existing.item.status !== "available" && item.status === "available") existing.item = item;
    else if (!existing.item.imageUrl && item.imageUrl) existing.item = item;
  }
  return [...grouped.values()].sort((a, b) => {
    const rate = (b.item.dayRateSar ?? 0) - (a.item.dayRateSar ?? 0);
    if (rate !== 0) return rate;
    // A named kit beats a single piece when the day rate is the same.
    return kitRank(a.item.name) - kitRank(b.item.name);
  });
}

function kitRank(name: string) {
  return /kit|package|full set/i.test(name) ? 0 : 1;
}

function toSar(value: number | string | null | undefined) {
  const amount = value == null ? null : Number(value);
  return amount != null && Number.isFinite(amount) ? amount : null;
}

/** jsonb may be anything from the wire; keep only usable {label, qty} lines. */
function toKitContents(value: unknown): KitContentItem[] {
  if (!Array.isArray(value)) return [];
  const items: KitContentItem[] = [];
  for (const entry of value) {
    if (!entry || typeof entry !== "object") continue;
    const label = "label" in entry ? entry.label : null;
    const qty = "qty" in entry ? Number(entry.qty) : NaN;
    if (typeof label !== "string" || !label.trim()) continue;
    if (!Number.isFinite(qty) || qty < 1) continue;
    items.push({ label: label.trim(), qty: Math.floor(qty) });
  }
  return items;
}

function toSpecs(value: unknown): GearSpec[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) =>
    entry && typeof entry.label === "string" && typeof entry.value === "string" && entry.label.trim() && entry.value.trim()
      ? [{ label: entry.label.trim(), value: entry.value.trim() }]
      : [],
  );
}
