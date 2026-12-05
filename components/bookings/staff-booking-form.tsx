"use client";

import { useActionState, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { enGB } from "react-day-picker/locale";
import { addStaffBooking, type BookingActionState } from "@/app/actions/booking-actions";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { quoteCart } from "@/lib/rent/cart-rules";
import { formatSar, rentalDays, type Fulfilment } from "@/lib/rent/dates";
import type { EquipmentCategory } from "@/lib/supabase/types";

type Piece = { barcode: string; name: string; category: EquipmentCategory; dayRateSar: number | null };
type Zone = { slug: string; nameEn: string; feeSar: number | null };

export default function StaffBookingForm({
  pieces,
  zones,
  fallbackFeeSar,
  today,
  initial,
}: {
  pieces: Piece[];
  zones: Zone[];
  fallbackFeeSar: number | null;
  today: string;
  initial: { barcode: string; start: string };
}) {
  const router = useRouter();
  const [picked, setPicked] = useState<string[]>(() =>
    pieces.some((piece) => piece.barcode === initial.barcode) ? [initial.barcode] : []
  );
  const [search, setSearch] = useState("");
  const [start, setStart] = useState(/^\d{4}-\d{2}-\d{2}$/.test(initial.start) ? initial.start : "");
  const [end, setEnd] = useState("");
  const [fulfilment, setFulfilment] = useState<Fulfilment>("collect");
  const [zoneSlug, setZoneSlug] = useState(zones[0]?.slug ?? "");
  const [state, action, pending] = useActionState(async (prev: BookingActionState, formData: FormData) => {
    const result = await addStaffBooking(prev, formData);
    if (result.success) router.push("/manager");
    return result;
  }, {});

  const chosen = pieces.filter((piece) => picked.includes(piece.barcode));
  const matches = useMemo(() => {
    const term = search.trim().toLowerCase();
    return pieces.filter(
      (piece) => !term || piece.name.toLowerCase().includes(term) || piece.barcode.toLowerCase().includes(term)
    );
  }, [pieces, search]);

  const fee = fulfilment === "collect" ? 0 : (zones.find((zone) => zone.slug === zoneSlug)?.feeSar ?? fallbackFeeSar);
  const days = start && end ? rentalDays(start, end) : 0;
  const stored = quoteCart(days, chosen.map((piece) => piece.dayRateSar), fulfilment, fee);

  function toggle(barcode: string) {
    setPicked((list) => (list.includes(barcode) ? list.filter((code) => code !== barcode) : [...list, barcode]));
  }

  return (
    <form action={action} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      {picked.map((barcode) => (
        <input key={barcode} type="hidden" name="barcode" value={barcode} />
      ))}
      <input type="hidden" name="start" value={start} />
      <input type="hidden" name="end" value={end} />
      <input type="hidden" name="fulfilment" value={fulfilment} />
      {fulfilment === "delivery" ? <input type="hidden" name="deliveryZone" value={zoneSlug} /> : null}

      <div className="flex flex-col gap-6">
        <Card className="flex flex-col gap-3 p-4">
          <FieldLabel htmlFor="piece-search">Gear ({chosen.length} picked)</FieldLabel>
          {chosen.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {chosen.map((piece) => (
                <Button key={piece.barcode} type="button" size="sm" variant="secondary" onClick={() => toggle(piece.barcode)}>
                  {piece.name} · {piece.barcode} ✕
                </Button>
              ))}
            </div>
          ) : null}
          <Input
            id="piece-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or barcode"
            autoComplete="off"
          />
          <ul className="max-h-72 divide-y divide-border overflow-y-auto rounded-md border border-border">
            {matches.map((piece) => (
              <li key={piece.barcode}>
                <label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-muted">
                  <input type="checkbox" checked={picked.includes(piece.barcode)} onChange={() => toggle(piece.barcode)} />
                  <span className="flex-1">{piece.name}</span>
                  <span className="font-mono text-xs text-muted-foreground">{piece.barcode}</span>
                </label>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="flex flex-col gap-3 p-4">
          <FieldSet className="gap-2">
            <FieldLegend variant="label">Dates</FieldLegend>
            <Calendar
              mode="range"
              locale={enGB}
              weekStartsOn={0}
              selected={{ from: start ? toDate(start) : undefined, to: end ? toDate(end) : undefined }}
              // First tap is pickup, second is return; a tap after a full range starts over.
              onSelect={(_range, tapped) => {
                const day = toIso(tapped);
                if (!start || end || day <= start) {
                  setStart(day);
                  setEnd("");
                } else {
                  setEnd(day);
                }
              }}
              disabled={{ before: toDate(today) }}
              className="bg-transparent p-0"
            />
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {start && end ? `Pickup ${start}, return ${end} (${days} ${days === 1 ? "day" : "days"})` : start ? "Now tap the return day." : "Tap the pickup day."}
            </p>
          </FieldSet>
        </Card>
      </div>

      <Card className="flex h-fit flex-col gap-4 p-4">
        <FieldGroup className="gap-3">
          <Field>
            <FieldLabel htmlFor="name">Customer name</FieldLabel>
            <Input id="name" name="name" required />
          </Field>
          <Field>
            <FieldLabel htmlFor="phone">Phone (WhatsApp)</FieldLabel>
            <Input id="phone" name="phone" type="tel" placeholder="05xxxxxxxx" required />
          </Field>
          <Field>
            <FieldLabel>Delivery</FieldLabel>
            <ToggleGroup
              value={[fulfilment]}
              onValueChange={(value) => {
                const next = value[0];
                if (next === "delivery" || next === "collect") setFulfilment(next);
              }}
              className="w-full"
            >
              <ToggleGroupItem value="collect" className="flex-1">
                Collects
              </ToggleGroupItem>
              <ToggleGroupItem value="delivery" className="flex-1">
                Delivery
              </ToggleGroupItem>
            </ToggleGroup>
          </Field>
          {fulfilment === "delivery" ? (
            <Field>
              <FieldLabel htmlFor="zone">Zone</FieldLabel>
              <NativeSelect id="zone" value={zoneSlug} onChange={(event) => setZoneSlug(event.target.value)} className="w-full">
                {zones.map((zone) => (
                  <option key={zone.slug} value={zone.slug}>
                    {zone.nameEn}
                    {zone.feeSar != null ? ` (${formatSar(zone.feeSar, "")})` : ""}
                  </option>
                ))}
              </NativeSelect>
            </Field>
          ) : null}
          <Field>
            <FieldLabel htmlFor="customTotal">Agreed total (SAR, VAT included)</FieldLabel>
            <Input id="customTotal" name="customTotal" type="number" inputMode="decimal" min="0" step="0.01" />
            <FieldDescription>
              Stored-rate price: {formatSar(stored.total, "set dates and rates")}. Leave blank to use it.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="note">Note</FieldLabel>
            <Textarea id="note" name="note" rows={2} maxLength={500} placeholder="e.g. Paid deposit by transfer" />
          </Field>
        </FieldGroup>

        {state.error ? (
          <p role="alert" className="text-sm text-destructive">
            {state.error}
          </p>
        ) : null}

        <Button type="submit" disabled={pending || picked.length === 0 || days < 1}>
          {pending ? "Saving…" : "Save booking"}
        </Button>
      </Card>
    </form>
  );
}

function toDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toIso(date: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
