import { storefrontMenu } from "../lib/storefront";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { authClient } from "../lib/auth";
import { restaurantDisplayName } from "../lib/restaurant-name";
import { Btn } from "./kit";
import { MenuQr } from "./menu-qr";
import { useCurrentRestaurant } from "../queries/restaurants";
import { useAdminRealtime } from "../queries/admin-realtime";
import { ChartNoAxesColumn, ClipboardList, LayoutDashboard, Menu, QrCode, Settings, Table2, Users, UtensilsCrossed, X } from "lucide-react";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/tables", label: "Tables & Bills", icon: Table2 },
  { href: "/admin/menu", label: "Menu", icon: UtensilsCrossed },
  { href: "/admin/reports", label: "Sales reports", icon: ChartNoAxesColumn },
  { href: "/admin/payment-qr", label: "Add payment QR", icon: QrCode, ownerOnly: true },
  { href: "/admin/admins", label: "Admins", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

/** Guards every /admin page. The server enforces the role too; this only avoids a flash of content. */
export function AdminLayout({ children }: { children: ReactNode }) {
  const { data } = authClient.useSession();
  const { data: restaurant } = useCurrentRestaurant();
  const [location] = useLocation();
  const realtimePage = location === "/admin/orders" || location === "/admin/tables" || /^\/admin\/tables\/\d+$/.test(location);
  useAdminRealtime(restaurant?.id, realtimePage && (restaurant?.access === "active" || restaurant?.access === "grandfathered"));
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuToggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
        mobileMenuToggle.current?.focus();
      }
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen p-3 sm:p-4 md:flex md:items-start md:gap-6 md:p-4 xl:gap-8 xl:p-6 print:block print:p-0">
      <aside className="hk-raised no-print overflow-hidden rounded-xl md:sticky md:top-4 md:flex md:max-h-[calc(100dvh-2rem)] md:min-h-[min(36rem,calc(100dvh-2rem))] md:w-56 md:shrink-0 md:flex-col md:overflow-auto md:rounded-2xl xl:top-6 xl:max-h-[calc(100dvh-3rem)] xl:w-60">
        <div className="flex items-center justify-between gap-3 px-4 py-3 md:block md:px-4 md:pt-5">
          <Link href="/admin" className="flex min-w-0 items-center gap-2.5 rounded-lg">
            <span className="min-w-0"><span className="hk-kicker block">Staff</span><span className="font-display block truncate leading-tight">{restaurantDisplayName(restaurant?.name) ?? "Staff dashboard"}</span></span>
          </Link>
          <button
            ref={mobileMenuToggle}
            type="button"
            className="hk-secondary inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hk-blue)] md:hidden"
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileMenuOpen}
            aria-controls="admin-workspace-menu"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
        <div
          id="admin-workspace-menu"
          className={`${mobileMenuOpen ? "block" : "hidden"} max-h-[calc(100dvh-5rem)] overflow-y-auto pb-2 md:flex md:max-h-none md:flex-1 md:flex-col md:overflow-visible md:pb-0`}
        >
          <Link href="/admin/restaurants" className="mx-4 mt-2 inline-block text-xs font-semibold text-[var(--hk-blue)] hover:underline md:mt-3">Switch restaurant</Link>
          <nav aria-label="Staff workspace" className="mx-3 flex shrink-0 flex-col gap-1 px-1 py-2">
            {NAV.filter((n) => !n.ownerOnly || restaurant?.role === "owner").map((n) => {
              const active = n.exact ? location === n.href : location.startsWith(n.href);
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className="hk-nav-link inline-flex min-w-0 items-center gap-2.5 rounded-lg px-3 py-3 text-sm font-medium"
                >
                  <n.icon className="shrink-0" size={17} aria-hidden="true" />
                  <span className="min-w-0 break-words">{n.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="mx-4 mt-2 grid grid-cols-2 items-center gap-x-3 gap-y-2 border-t border-[var(--hk-line)] py-3 md:mt-auto md:flex md:flex-col md:items-start md:gap-0 md:py-4">
            <p className="col-span-2 truncate text-xs text-[var(--hk-muted)] md:col-span-1">{data?.user.name}</p>
            {restaurant && <Link href={storefrontMenu(restaurant.id)} className="min-w-0 break-words text-xs font-semibold text-[var(--hk-blue)] hover:underline md:mt-2 md:block">Customer menu</Link>}
            {restaurant?.role === "owner" && <div className="min-w-0"><MenuQr key={restaurant.id} restaurantId={restaurant.id} restaurantName={restaurantDisplayName(restaurant.name) ?? restaurant.name} /></div>}
            <Link href="/admin/account" className="min-w-0 break-words text-xs font-semibold text-[var(--hk-blue)] hover:underline md:mt-2 md:block">My account</Link>
            {restaurant?.role === "owner" && <Link href="/admin/billing" className="min-w-0 break-words text-xs font-semibold text-[var(--hk-blue)] hover:underline md:mt-2 md:block">Billing</Link>}
            <Btn
              variant="ghost"
              size="sm"
              className="h-10 min-w-0 justify-start px-2 md:mt-2 md:h-8 md:px-0"
              onClick={async () => {
                await authClient.signOut();
                window.location.assign("/admin/login");
              }}
            >
              Sign out
            </Btn>
          </div>
        </div>
      </aside>
      <main className="mx-auto w-full min-w-0 max-w-[90rem] flex-1 p-4 sm:p-6 md:px-0 md:pt-4 md:pr-2 xl:pr-4 print:p-0">{children}</main>
    </div>
  );
}
