import StaffBookingForm from "@/components/bookings/staff-booking-form";
import { getPublicDeliveryFee, listPublicDeliveryZones } from "@/lib/rent/catalog";
import { riyadhToday } from "@/lib/rent/dates";
import { getAllEquipment } from "@/lib/supabase/queries";

export default async function NewBookingPage({ searchParams }: PageProps<"/manager/bookings/new">) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
  const [equipment, zones, fallbackFee] = await Promise.all([
    getAllEquipment(),
    listPublicDeliveryZones(),
    getPublicDeliveryFee(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-xl font-semibold">Add booking</h1>
        <p className="text-sm text-muted-foreground">
          For bookings by phone, WhatsApp or walk-in. It is confirmed on save and blocks these dates on the website.
        </p>
      </div>
      <StaffBookingForm
        pieces={equipment.map((item) => ({
          barcode: item.barcode,
          name: item.name,
          category: item.category,
          dayRateSar: item.day_rate_sar == null ? null : Number(item.day_rate_sar),
        }))}
        zones={zones}
        fallbackFeeSar={fallbackFee}
        today={riyadhToday()}
        initial={{ barcode: first(params.barcode), start: first(params.start) }}
      />
    </div>
  );
}
