import { storefrontCheckout, storefrontMenu, useStorefrontId } from "../lib/storefront";
import { useEffect, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { LayoutDashboard, ShoppingBag } from "lucide-react";
import { authClient, isAdmin } from "../lib/auth";
import { useMenu, useRestaurant } from "../queries/public";
import { useRestaurants } from "../queries/restaurants";
import { useCart } from "../lib/cart";
import { ErrorBox, Loading } from "./kit";

export function PublicLayout({ children }: { children: ReactNode }) {
  const restaurantId = useStorefrontId();
  const session = authClient.useSession();
  const isStaffAdmin = !session.isPending && isAdmin(session.data?.user);
  const memberships = useRestaurants(isStaffAdmin && restaurantId !== undefined && restaurantId > 0);
  const restaurant = useRestaurant();
  const cart = useCart();
  const menu = useMenu();
  const [location] = useLocation();
  const menuPath = storefrontMenu(restaurantId);
  const checkoutPath = storefrontCheckout(restaurantId);
  const ownsRestaurant = isStaffAdmin && restaurantId !== undefined && restaurantId > 0 &&
    memberships.data?.items.some((item) => item.id === restaurantId && item.role === "owner");
  const adminPath = memberships.data?.activeId === restaurantId ? "/admin" : "/admin/restaurants";
  // Keep the cart priced at the live menu, so the total always matches what the server charges.
  const sync = cart.sync;
  useEffect(() => {
    if (menu.data && !menu.isError) sync(menu.data);
  }, [menu.data, menu.isError, sync]);
  if (restaurantId !== undefined && restaurantId !== 0 && restaurant.isPending) return <Loading label="Loading restaurant…" />;
  if (restaurantId === 0 || (restaurantId !== undefined && restaurant.isError)) return <main className="mx-auto max-w-xl px-5 py-12"><ErrorBox message="This restaurant’s customer site is unavailable." onRetry={() => restaurant.refetch()} /></main>;
  return (
    <div className={`flex min-h-screen flex-col ${location === "/" ? "hk-home-layout" : ""}`}>
      <header className="sticky top-0 z-30 border-b border-[var(--hk-line)] bg-white/90 shadow-[0_4px_18px_#365c8c0b] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <Link href={restaurantId === undefined ? "/" : menuPath} className="hk-storefront-brand flex min-w-0 items-center gap-2.5 rounded-lg sm:gap-3">
            <span className="hk-storefront-brand-copy">
              <strong className="font-display">{restaurant.data?.name ?? "Restaurant"}</strong>
              <small>Powered by RestoFlow</small>
            </span>
          </Link>
          <nav aria-label="Storefront" className="flex shrink-0 items-center gap-2 text-sm font-semibold sm:gap-3">
            <Link href={menuPath} aria-current={location === menuPath ? "page" : undefined} className="hk-menu-link hk-nav-link rounded-lg px-3 py-2.5">Menu</Link>
            <Link href={checkoutPath} aria-current={location === checkoutPath ? "page" : undefined} className="hk-secondary hk-cart-link inline-flex items-center gap-1.5 rounded-lg px-3 py-2 sm:px-4">
              <ShoppingBag size={15} aria-hidden="true" />
              <span>Cart{cart.count > 0 ? ` · ${cart.count}` : ""}</span>
            </Link>
            {ownsRestaurant && <Link href={adminPath} aria-label={`Open ${restaurant.data?.name ?? "restaurant"} staff workspace`} className="hk-secondary inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg sm:h-auto sm:w-auto sm:gap-1.5 sm:px-3 sm:py-2">
              <LayoutDashboard size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Staff</span>
            </Link>}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8 sm:py-10">
        {isStaffAdmin && restaurantId !== undefined && restaurantId > 0 && memberships.isError &&
          <ErrorBox message="Could not verify staff access for this restaurant." onRetry={() => void memberships.refetch()} />}
        {children}
      </main>
      {(restaurant.data?.address || restaurant.data?.phone) && (
        <footer className={`mx-auto w-full max-w-6xl border-t border-[var(--hk-line)] px-4 pt-5 text-sm text-[var(--hk-muted)] sm:px-8 ${cart.count > 0 && location === menuPath ? "pb-28" : "pb-7"}`}>
          {restaurant.data.address && <p>{restaurant.data.address}</p>}
          {restaurant.data.phone && <p>{restaurant.data.phone}</p>}
        </footer>
      )}
    </div>
  );
}
