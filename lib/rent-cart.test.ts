import assert from "node:assert/strict";
import { test } from "node:test";
import { agreedRows, parseCart, parseLastHold, quoteCart } from "./rent/cart-rules";
import { holdRequestText } from "./rent/whatsapp";

test("cart price: day rates add up and the delivery fee is charged once, on the first piece", () => {
  // Alexa 2,800 + SkyPanel 3,850 for 2 days, delivered for 100.
  const cart = quoteCart(2, [2800, 3850], "delivery", 100);
  assert.deepEqual(cart.rows.map((row) => row.fee), [100, 0]);
  assert.deepEqual(cart.rows.map((row) => row.total), [5700, 7700]);
  assert.equal(cart.dayRateSar, 6650);
  assert.equal(cart.total, 13400);
});

test("cart cookie: a tampered cookie keeps only real barcodes, once each, at most 10", () => {
  assert.deepEqual(parseCart("CAM-0005,<script>,CAM-0005,,LGT-0069"), ["CAM-0005", "LGT-0069"]);
  assert.deepEqual(parseCart(""), []);
  const eleven = Array.from({ length: 11 }, (_, i) => `GRP-${String(i).padStart(4, "0")}`).join(",");
  assert.equal(parseCart(eleven).length, 10);
});

test("hold message: the customer's WhatsApp text names every piece held, the dates and the name", () => {
  const details = {
    customerName: "Rakan",
    items: [
      { name: "ARRI Alexa Mini", barcode: "CAM-0005" },
      { name: "ARRI SkyPanel S120", barcode: "LGT-0069" },
    ],
    start: "2026-12-10",
    end: "2026-12-12",
  };
  assert.equal(
    holdRequestText(details, "ar"),
    "هلا، حجزت:\n- ARRI Alexa Mini (CAM-0005)\n- ARRI SkyPanel S120 (LGT-0069)\nاستلام 2026-12-10، إرجاع 2026-12-12. الاسم: Rakan. أبغى أأكد الحجز.",
  );
  assert.match(holdRequestText(details, "en"), /CAM-0005[\s\S]*LGT-0069/);
});

test("last hold: only a wa.me link survives, so a tampered cookie can't send the customer elsewhere", () => {
  const heldUntil = "2026-12-03T14:10:00.000Z";
  assert.deepEqual(parseLastHold(JSON.stringify({ heldUntil, whatsappUrl: "https://wa.me/966539189968?text=hi" })), {
    heldUntil,
    whatsappUrl: "https://wa.me/966539189968?text=hi",
  });
  assert.deepEqual(parseLastHold(JSON.stringify({ heldUntil, whatsappUrl: "https://evil.example/wa.me" })), {
    heldUntil,
    whatsappUrl: undefined,
  });
  assert.equal(parseLastHold("not json"), null);
  assert.equal(parseLastHold(JSON.stringify({ whatsappUrl: "https://wa.me/1" })), null);
  assert.equal(parseLastHold(undefined), null);
});

test("agreed total: staff price of 5,000 sits on the first piece with its VAT, the others carry 0", () => {
  const { rows } = quoteCart(2, [2800, 3850], "collect", null);
  const agreed = agreedRows(rows, 5000);
  assert.deepEqual(agreed.map((row) => row.total), [5000, 0]);
  assert.deepEqual(agreed.map((row) => row.vat), [652.17, 0]);
});
