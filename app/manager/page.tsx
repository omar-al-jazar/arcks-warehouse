import Link from "next/link";
import BookingBoard from "@/components/bookings/booking-board";
import { buttonVariants } from "@/components/ui/button";

export default function ManagerToday() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-heading text-xl font-semibold">Today</h1>
        <Link href="/manager/bookings/new" className={buttonVariants()}>
          Add booking
        </Link>
      </div>
      <BookingBoard />
    </div>
  );
}
