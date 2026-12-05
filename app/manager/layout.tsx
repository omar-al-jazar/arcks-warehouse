import { requireRole } from "@/lib/auth/session";
import { STAFF } from "@/lib/auth/roles";
import NavBar from "@/components/nav-bar";

export const metadata = {
  robots: { index: false, follow: false },
};

export default async function ManagerLayout({ children }: LayoutProps<"/manager">) {
  const profile = await requireRole(STAFF);

  return (
    <div className="flex min-h-screen flex-col">
      <NavBar
        title="Warehouse desk"
        name={profile.name}
        links={[
          { href: "/manager", label: "Today" },
          { href: "/manager/calendar", label: "Calendar" },
          { href: "/manager/checkout", label: "Desk checkout" },
          { href: "/manager/return", label: "Return" },
          { href: "/manager/orders", label: "Desk orders" },
          { href: "/manager/add-equipment", label: "Add equipment" },
          { href: "/manager/settings", label: "Settings" },
        ]}
      />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">{children}</main>
    </div>
  );
}
