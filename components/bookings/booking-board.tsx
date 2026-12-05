import Link from "next/link";
import OrderActions from "@/components/bookings/order-actions";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatSar, rentalDays, riyadhToday, RIYADH } from "@/lib/rent/dates";
import { boardFor, type Order } from "@/lib/rent/orders";
import { confirmationText, whatsappLink } from "@/lib/rent/whatsapp";
import { getOpenOrders } from "@/lib/supabase/queries";

function day(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(
    new Date(`${iso}T12:00:00Z`)
  );
}

function clock(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", timeZone: RIYADH }).format(new Date(iso));
}

type Kind = "toConfirm" | "pickups" | "out" | "comingUp";

const SECTIONS: { kind: Kind; title: string; empty: string }[] = [
  { kind: "toConfirm", title: "New web bookings to confirm", empty: "No web bookings waiting." },
  { kind: "pickups", title: "Pickups today", empty: "Nothing to hand over today." },
  { kind: "out", title: "Out with customers", empty: "No booked gear is out." },
  { kind: "comingUp", title: "Coming up", empty: "No confirmed bookings ahead." },
];

/** The staff board: every live order, in the order the desk deals with them. */
export default async function BookingBoard() {
  const now = new Date();
  const today = riyadhToday(now);
  const board = boardFor(await getOpenOrders(), today, now);

  return (
    <div className="flex flex-col gap-8">
      {SECTIONS.map((section) => (
        <section key={section.kind} className="flex flex-col gap-3">
          <h2 className="font-heading text-base font-semibold">
            {section.title} <span className="text-muted-foreground">({board[section.kind].length})</span>
          </h2>
          {board[section.kind].length === 0 ? (
            <p className="text-sm text-muted-foreground">{section.empty}</p>
          ) : (
            board[section.kind].map((order) => <OrderCard key={order.ref} order={order} kind={section.kind} today={today} />)
          )}
        </section>
      ))}
    </div>
  );
}

function OrderCard({ order, kind, today }: { order: Order; kind: Kind; today: string }) {
  const days = rentalDays(order.start, order.end);
  const message = whatsappLink(
    order.customerPhone,
    confirmationText({
      customerName: order.customerName,
      gearName: order.pieces.map((piece) => piece.name).join("، "),
      barcode: order.pieces.map((piece) => piece.barcode).join(", "),
      start: order.start,
      end: order.end,
    })
  );

  return (
    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{order.customerName}</span>
          <a href={message} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline-offset-4 hover:underline">
            {order.customerPhone}
          </a>
          <Badge variant="outline">{order.source === "web" ? "Website" : "Staff"}</Badge>
          {kind === "toConfirm" && order.heldUntil ? <Badge variant="warn">Hold ends {clock(order.heldUntil)}</Badge> : null}
          {kind === "pickups" && order.start < today ? <Badge variant="destructive">Pickup was {day(order.start)}</Badge> : null}
          {kind === "out" && order.end < today ? <Badge variant="destructive">Overdue</Badge> : null}
          {kind === "out" && order.end === today ? <Badge variant="warn">Due back today</Badge> : null}
        </div>
        <p className="text-sm">
          {day(order.start)} → {day(order.end)} <span className="text-muted-foreground">({days} {days === 1 ? "day" : "days"})</span>
          <span className="text-muted-foreground">
            {" "}
            · {order.fulfilment === "collect" ? "Collects" : `Delivery${order.zoneName ? `, ${order.zoneName}` : ""}`}
            {order.total != null ? ` · ${formatSar(order.total, "")}` : ""}
          </span>
        </p>
        <ul className="text-sm text-muted-foreground">
          {order.pieces.map((piece) => (
            <li key={piece.barcode}>
              {piece.name} <span className="font-mono text-xs">{piece.barcode}</span>
            </li>
          ))}
        </ul>
        {order.note ? <p className="text-sm italic text-muted-foreground">{order.note}</p> : null}
      </div>
      <div className="shrink-0">
        {kind === "toConfirm" ? <OrderActions orderRef={order.ref} actions={["confirm", "cancel"]} /> : null}
        {kind === "pickups" ? <OrderActions orderRef={order.ref} actions={["handover", "cancel"]} /> : null}
        {kind === "comingUp" ? <OrderActions orderRef={order.ref} actions={["cancel"]} /> : null}
        {kind === "out" ? (
          <Link href="/manager/return" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
            Scan returns
          </Link>
        ) : null}
      </div>
    </Card>
  );
}
