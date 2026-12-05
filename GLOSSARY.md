# Glossary

The words ARC uses in code, copy and issues. One database serves two sides: the **shop** (`/rent`, public) and the **warehouse** (`/manager`, `/owner`, staff).

## Gear

- **Piece**: one rentable item in `equipment`, known by its **barcode** (`CAM-0005`). The shop calls a piece a **kit** in URLs and code (`/rent/[barcode]`, `KitBooking`) because many pieces are bundles.
- **Kit contents**: what arrives in a piece's case, listed on its kit page (`kit_contents`).
- **Category**: `camera`, `lighting` or `grip`. Arabic: كاميرات، إضاءة، قبضة ومساند.
- **Day rate**: the stored price for one rental day, in SAR, VAT included.

## Shop

- **Chapter**: one full-screen category section on `/rent`.
- **Lead**: the piece a chapter shows; the top-ranked piece of that category with a photo (`kitRank`).
- **Cutout**: a lead photo with its background removed (`public/gear/<barcode>.png`), shown floating, no frame.
- **Cart**: the barcodes a visitor picked, kept in the `rent_cart` cookie, at most 10. Every piece in a cart books on the same dates.
- **Hold**: a booking with status `held`. It blocks the dates for 2 hours until the house confirms it. A cart hold is one row per piece, written in one statement: all held or none.
- **Last hold**: the `rent_last_hold` cookie that keeps the WhatsApp button on the cart page after the cart empties.
- **Hold message**: the WhatsApp text the customer sends the house after a hold, listing every piece (`holdRequestText`).

## Price

- **Rental days**: nights between pickup and return; pickup 3 Dec, return 5 Dec is 2 days.
- **Quote**: the price the server computes from stored rates (`quote()`); never an amount from a form.
- **Fulfilment**: `delivery` (to a **delivery zone** in Riyadh, for that zone's fee) or `collect` (free pickup).
- **Delivery fee**: charged once per hold. In a cart hold it sits on the first piece's row.
- **VAT-inclusive**: the total is rate x days + fee; the 15% VAT shown is the share already inside it.
- **Riyadh date**: "today" and every rental date are dates in `Asia/Riyadh`.

## Bookings

Status moves `held` → `confirmed` → `out` → `returned`. Staff (owner or manager) confirm a `held` order, or cancel a `held` or `confirmed` one, on the Today board. **Hand over** puts every confirmed piece of the order out on one desk checkout; scanning a piece back on Return marks its booking `returned`. A hold nobody confirms lapses after 2 hours and frees its dates.

- **Order**: all booking rows sharing one `order_ref`: a web cart, or one staff booking. Confirm, cancel and hand over act on the whole order.
- **Staff booking**: an order staff add for a phone, WhatsApp or walk-in customer (`source = staff`). Confirmed on save; may carry an agreed total instead of the stored-rate price.
- **Desk checkout**: gear handed out at the warehouse desk (`checkout_orders`). It may not take a piece a live booking needs before the checkout's due date.

## Warehouse

- **Owner**: staff role with everything, including settings, staff and bookings. **Manager**: staff role for checkout, return and adding gear.
- **Checkout** (warehouse): gear leaves the building with a crew; the piece becomes `checked_out`. Not the shop's booking form.
- **Return**: gear comes back; the piece becomes `available`.
- **Maintenance**: a piece out of service; it cannot be checked out.
