import { z } from "zod";
import { isSaudiMobileDigits, normalizeWhatsappDigits } from "@/lib/rent/whatsapp";
import { optionalSar, optionalText } from "./common";

export const orderDecisionSchema = z.object({
  orderRef: z.uuid(),
  decision: z.enum(["confirm", "cancel"]),
});

export const orderRefSchema = z.uuid();

const isoDate = (message: string) => z.string().regex(/^\d{4}-\d{2}-\d{2}$/, message);

/** A booking staff take by phone, WhatsApp or walk-in. Confirmed on save. */
export const staffBookingSchema = z
  .object({
    barcodes: z
      .array(z.string().trim().min(1).max(64))
      .min(1, "Pick at least one piece.")
      .max(30, "At most 30 pieces in one booking.")
      .transform((codes) => [...new Set(codes)]),
    start: isoDate("Pick a pickup date."),
    end: isoDate("Pick a return date."),
    name: z.string().trim().min(2, "Enter the customer's name.").max(80, "Name is too long."),
    phone: z.string().trim().regex(/^\+?[0-9][0-9\s-]{7,18}$/, "Enter the customer's phone number."),
    fulfilment: z.enum(["delivery", "collect"], { error: "Choose delivery or collection." }),
    deliveryZone: z.string().trim().optional().transform((value) => value || undefined),
    customTotal: optionalSar("Agreed total"),
    note: optionalText(500),
  })
  .refine((value) => value.end > value.start, { message: "Return must be after pickup.", path: ["end"] });

export const deliveryFeeSchema = z.object({
  deliveryFee: optionalSar("Delivery fee"),
});

/** Owner Settings: one fee field per zone slug (`fee_<slug>`). Blank clears. */
export const deliveryZonesSchema = z.object({
  zones: z
    .string()
    .trim()
    .min(1, "No zones to save.")
    .transform((raw) =>
      raw
        .split(",")
        .map((slug) => slug.trim())
        .filter(Boolean)
    )
    .refine((slugs) => slugs.length > 0, "No zones to save."),
});

/** Owner Settings: blank clears; otherwise store wa.me digits (9665…). */
export const businessWhatsappSchema = z.object({
  businessWhatsapp: z
    .string()
    .trim()
    .transform((value) => normalizeWhatsappDigits(value))
    .refine(
      (digits) => digits === null || isSaudiMobileDigits(digits),
      "Enter a Saudi mobile number (05xxxxxxxx)."
    ),
});
