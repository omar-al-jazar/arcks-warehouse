import assert from "node:assert/strict";
import test from "node:test";
import { boardFor, groupOrders, type BookingRow } from "./rent/orders";

const row = (over: Partial<BookingRow>): BookingRow => ({
  id: 1,
  order_ref: "a",
  status: "confirmed",
  source: "web",
  start_date: "2026-12-05",
  end_date: "2026-12-07",
  held_until: null,
  fulfilment: "collect",
  customer_name: "Sara",
  customer_phone: "0500000000",
  total_sar: 100,
  note: null,
  created_at: "2026-12-05T10:00:00Z",
  pieceName: "Sony FX6",
  barcode: "CAM-0007",
  zoneName: null,
  ...over,
});

test("staff board: a cart is one order, and each order lands in the right list for today", () => {
  const now = new Date("2026-12-05T12:00:00Z");
  const orders = groupOrders([
    // Web cart of two pieces, hold still running: to confirm, total adds up.
    row({ id: 1, order_ref: "cart", status: "held", held_until: "2026-12-05T13:00:00Z", total_sar: 300 }),
    row({ id: 2, order_ref: "cart", status: "held", held_until: "2026-12-05T13:00:00Z", total_sar: 0, barcode: "CAM-0016" }),
    // Expired hold: on no list.
    row({ id: 3, order_ref: "lapsed", status: "held", held_until: "2026-12-05T11:00:00Z" }),
    // Confirmed for today: pickup. Confirmed for later: coming up.
    row({ id: 4, order_ref: "today", status: "confirmed" }),
    row({ id: 5, order_ref: "later", status: "confirmed", start_date: "2026-12-10", end_date: "2026-12-12" }),
    // One piece back, one still out: the order is still out.
    row({ id: 6, order_ref: "part", status: "returned" }),
    row({ id: 7, order_ref: "part", status: "out", barcode: "LGT-0024" }),
  ]);
  const board = boardFor(orders, "2026-12-05", now);

  assert.deepEqual(board.toConfirm.map((o) => [o.ref, o.pieces.length, o.total]), [["cart", 2, 300]]);
  assert.deepEqual(board.pickups.map((o) => o.ref), ["today"]);
  assert.deepEqual(board.comingUp.map((o) => o.ref), ["later"]);
  assert.deepEqual(board.out.map((o) => o.ref), ["part"]);
});
