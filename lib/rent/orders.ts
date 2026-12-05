import type { BookingFulfilment, BookingSource, BookingStatus } from "@/lib/supabase/types";

/** One booking row as the staff board reads it. */
export type BookingRow = {
  id: number;
  order_ref: string;
  status: BookingStatus;
  source: BookingSource;
  start_date: string;
  end_date: string;
  held_until: string | null;
  fulfilment: BookingFulfilment;
  customer_name: string;
  customer_phone: string;
  total_sar: number | null;
  note: string | null;
  created_at: string;
  pieceName: string;
  barcode: string;
  zoneName: string | null;
};

/** All rows of one order share customer and dates; the first row speaks for them. */
export type Order = {
  ref: string;
  status: BookingStatus;
  source: BookingSource;
  start: string;
  end: string;
  heldUntil: string | null;
  fulfilment: BookingFulfilment;
  zoneName: string | null;
  customerName: string;
  customerPhone: string;
  note: string | null;
  createdAt: string;
  total: number | null;
  pieces: { name: string; barcode: string; status: BookingStatus }[];
};

export type Board = {
  toConfirm: Order[];
  pickups: Order[];
  out: Order[];
  comingUp: Order[];
};

export function groupOrders(rows: BookingRow[]): Order[] {
  const orders = new Map<string, Order>();
  for (const row of rows) {
    const order = orders.get(row.order_ref);
    if (order) {
      order.pieces.push({ name: row.pieceName, barcode: row.barcode, status: row.status });
      order.total = order.total == null || row.total_sar == null ? null : order.total + row.total_sar;
      continue;
    }
    orders.set(row.order_ref, {
      ref: row.order_ref,
      status: row.status,
      source: row.source,
      start: row.start_date,
      end: row.end_date,
      heldUntil: row.held_until,
      fulfilment: row.fulfilment,
      zoneName: row.zoneName,
      customerName: row.customer_name,
      customerPhone: row.customer_phone,
      note: row.note,
      createdAt: row.created_at,
      total: row.total_sar,
      pieces: [{ name: row.pieceName, barcode: row.barcode, status: row.status }],
    });
  }
  // A part-returned order stays "out" while any piece is still with the customer.
  for (const order of orders.values()) {
    order.status = STATUS_ORDER.find((status) => order.pieces.some((piece) => piece.status === status)) ?? order.status;
  }
  return [...orders.values()];
}

const STATUS_ORDER: BookingStatus[] = ["out", "confirmed", "held", "returned", "cancelled"];

/**
 * The staff board for `today` (a Riyadh date): web holds to answer, gear to hand over,
 * gear that is out (overdue first), and later confirmed bookings. Expired holds are left off.
 */
export function boardFor(orders: Order[], today: string, now: Date): Board {
  const live = (order: Order) =>
    order.status !== "held" || (order.heldUntil != null && new Date(order.heldUntil).getTime() > now.getTime());
  const byStart = (a: Order, b: Order) => a.start.localeCompare(b.start);
  return {
    toConfirm: orders.filter((order) => order.status === "held" && live(order)).sort(byStart),
    pickups: orders.filter((order) => order.status === "confirmed" && order.start <= today).sort(byStart),
    out: orders
      .filter((order) => order.status === "out")
      .sort((a, b) => a.end.localeCompare(b.end)),
    comingUp: orders.filter((order) => order.status === "confirmed" && order.start > today).sort(byStart),
  };
}
