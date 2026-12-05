import { quote, VAT_RATE, type Fulfilment } from "./dates";

/**
 * Price a cart: every piece on the same dates, the delivery fee charged once on the first piece.
 * `rows` are what the server stores (one booking per piece); the rest is what the form shows.
 */
export function quoteCart(days: number, dayRates: (number | null)[], fulfilment: Fulfilment, deliveryFee: number | null) {
  const rows = dayRates.map((rate, index) => quote(days, rate, fulfilment, index === 0 ? deliveryFee : 0));
  const dayRateSar = dayRates.some((rate) => rate == null) ? null : dayRates.reduce<number>((sum, rate) => sum + (rate ?? 0), 0);
  return { ...quote(days, dayRateSar, fulfilment, deliveryFee), dayRateSar, rows };
}

/**
 * A total staff agreed with the customer replaces the stored-rate price.
 * The whole amount (VAT inside, like every shop price) sits on the first piece; the rest carry 0.
 */
export function agreedRows<Row extends { total: number | null; vat: number | null }>(rows: Row[], agreedTotal: number) {
  const vat = Math.round(((agreedTotal * VAT_RATE) / (1 + VAT_RATE)) * 100) / 100;
  return rows.map((row, index) => ({ ...row, total: index === 0 ? agreedTotal : 0, vat: index === 0 ? vat : 0 }));
}

export const CART_MAX = 10;
const BARCODE = /^[A-Za-z0-9-]{1,64}$/;

/** Barcodes from the `rent_cart` cookie. The cookie is untrusted: drop anything that isn't a barcode. */
export function parseCart(raw: string): string[] {
  return [...new Set(raw.split(",").filter((code) => BARCODE.test(code)))].slice(0, CART_MAX);
}

export type LastHold = { heldUntil: string; whatsappUrl?: string };

/** The `rent_last_hold` cookie. Untrusted: keep the WhatsApp link only if it really goes to wa.me. */
export function parseLastHold(raw: string | undefined): LastHold | null {
  try {
    const hold = raw ? (JSON.parse(raw) as Partial<LastHold>) : null;
    if (typeof hold?.heldUntil !== "string") return null;
    const url = typeof hold.whatsappUrl === "string" && hold.whatsappUrl.startsWith("https://wa.me/") ? hold.whatsappUrl : undefined;
    return { heldUntil: hold.heldUntil, whatsappUrl: url };
  } catch {
    return null;
  }
}
