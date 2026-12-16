import { ArrowLeft, ArrowRight, CakeSlice, CookingPot, Plus, UtensilsCrossed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import type { LucideIcon } from "lucide-react";
import { PublicLayout } from "../components/public-layout";
import { Btn, Empty, ErrorBox, Loading, money } from "../components/kit";
import { PAGE_SIZE, pageItems, Pagination } from "../components/pagination";
import { useCart } from "../lib/cart";
import { storefrontCheckout, storefrontOrder, useStorefrontId } from "../lib/storefront";
import { readTableReceipt } from "../lib/table-receipt";
import { useMenu } from "../queries/public";

type CategoryId = "starters" | "mains" | "desserts";

const categories: { id: CategoryId; name: string; description: string; image: string; alt: string; icon: LucideIcon }[] = [
  {
    id: "starters",
    name: "Starters",
    description: "A delicious beginning, made fresh in our kitchen.",
    image: "/images/momo-kothey.jpg",
    alt: "Golden pan-seared momos and dumplings on a serving plate",
    icon: UtensilsCrossed,
  },
  {
    id: "mains",
    name: "Mains",
    description: "Comforting Himalayan meals, full of flavor.",
    image: "/images/dal-bhat-set.jpg",
    alt: "A traditional Nepali Dal Bhat Thali with rice, lentils, greens, and vegetables",
    icon: CookingPot,
  },
  {
    id: "desserts",
    name: "Desserts",
    description: "A sweet little finish to your meal.",
    image: "/images/gulab-jamun.jpg",
    alt: "Traditional Gulab Jamun and milk cake arranged for Diwali",
    icon: CakeSlice,
  },
];

function categoryFor(value: string): CategoryId | undefined {
  const category = value.trim().toLowerCase();
  if (/drink|beverage/.test(category)) return undefined;
  if (/dessert|sweet/.test(category)) return "desserts";
  if (/starter|appetizer|snack/.test(category)) return "starters";
  return "mains";
}

function Menu() {
  const restaurantId = useStorefrontId();
  const menu = useMenu();
  const receipt = readTableReceipt(restaurantId);
  const cart = useCart();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>();
  const [page, setPage] = useState(1);
  const categorySection = useRef<HTMLElement>(null);
  const checkoutPath = storefrontCheckout(restaurantId);

  useEffect(() => {
    if (selectedCategory) categorySection.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedCategory]);

  const categorized = menu.data?.filter((item) => categoryFor(item.category) === selectedCategory) ?? [];
  const pagedItems = pageItems(categorized, page);
  const categoryCounts = new Map<CategoryId, number>(categories.map((category) => [
    category.id,
    menu.data?.filter((item) => categoryFor(item.category) === category.id).length ?? 0,
  ]));

  function chooseCategory(id: CategoryId) {
    setSelectedCategory(id);
    setPage(1);
  }

  function showCategories() {
    setSelectedCategory(undefined);
    setPage(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <PublicLayout>
      <div className="menu-page">
        <div className="menu-heading">
          <div>
            <p className="menu-eyebrow">Fresh from our kitchen</p>
            <h1 className="menu-title">{selectedCategory ? categories.find((category) => category.id === selectedCategory)?.name : "Explore our menu"}</h1>
            <p className="menu-subtitle">
              {selectedCategory
                ? "Choose your favorites and add them to your order."
                : "Choose a category to discover your next favorite."}
            </p>
          </div>
          <div className="menu-heading-links">
            {receipt && <Link href={storefrontOrder(receipt.orderId, restaurantId)} className="menu-return-link">Return to table bill <ArrowRight size={14} aria-hidden="true" /></Link>}
            {cart.count > 0 && <Link href={checkoutPath} className="menu-cart-link">View order · {cart.count}</Link>}
          </div>
        </div>

        {menu.isError && <ErrorBox message="Could not load the menu." onRetry={() => menu.refetch()} />}
        {menu.isLoading && <Loading label="Loading menu…" />}

        <section className="menu-category-grid" aria-label="Menu categories">
          {categories.map((category) => {
            const Icon = category.icon;
            const active = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={active}
                className={`menu-category-card${active ? " is-active" : ""}`}
                onClick={() => chooseCategory(category.id)}
              >
                <span className="menu-category-image">
                  <img src={category.image} alt={category.alt} loading="lazy" decoding="async" />
                  <span className="menu-category-icon"><Icon size={17} aria-hidden="true" /></span>
                  {menu.data && <span className="menu-category-count">{categoryCounts.get(category.id)} items</span>}
                </span>
                <span className="menu-category-details">
                  <strong>{category.name}</strong>
                  <small>{category.description}</small>
                  <span className="menu-category-action">Browse {category.name.toLowerCase()} <ArrowRight size={14} aria-hidden="true" /></span>
                </span>
              </button>
            );
          })}
        </section>

        {selectedCategory && (
          <section ref={categorySection} className="menu-category-results" aria-labelledby="selected-category-title">
            <div className="menu-section-heading">
              <div>
                <p className="menu-eyebrow">Discover something delicious</p>
                <h2 id="selected-category-title">{categories.find((category) => category.id === selectedCategory)?.name}</h2>
              </div>
              <button type="button" className="menu-back-button" onClick={showCategories}>
                <ArrowLeft size={15} aria-hidden="true" /> All categories
              </button>
            </div>

            {menu.data && categorized.length === 0 && <Empty title="No items in this category yet" hint="Please check back soon." />}
            <ul className="menu-item-list">
              {pagedItems.items.map((item) => {
                const quantity = cart.lines.find((line) => line.menuItemId === item.id)?.quantity ?? 0;
                return (
                  <li key={item.id} className="menu-item-row">
                    <div className="menu-item-copy">
                      <p className="menu-item-name">{item.name}</p>
                      {!item.isAvailable && <p className="menu-item-sold-out">Currently unavailable</p>}
                    </div>
                    <div className="menu-item-actions">
                      <strong>{money(item.priceCents)}</strong>
                      {item.isAvailable && (quantity === 0 ? (
                        <Btn size="sm" variant="secondary" aria-label={`Add ${item.name} to your order`} onClick={() => cart.add({ menuItemId: item.id, name: item.name, priceCents: item.priceCents })}>
                          <Plus size={14} aria-hidden="true" /> Add
                        </Btn>
                      ) : (
                        <div className="menu-quantity-control">
                          <Btn size="sm" variant="secondary" aria-label={`Remove one ${item.name}`} onClick={() => cart.setQuantity(item.id, quantity - 1)}>−</Btn>
                          <span>{quantity}</span>
                          <Btn size="sm" variant="secondary" aria-label={`Add one ${item.name}`} onClick={() => cart.setQuantity(item.id, quantity + 1)}>+</Btn>
                        </div>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
            {categorized.length > PAGE_SIZE && <Pagination page={pagedItems.currentPage} totalItems={categorized.length} onPageChange={setPage} />}
          </section>
        )}

        {cart.count > 0 && (
          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#eadcc9] bg-[#fffdf8f2] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_#523a2119] backdrop-blur sm:px-8">
            <div className="mx-auto flex max-w-[68rem] flex-wrap items-center justify-between gap-2">
              <p className="text-sm">{cart.count} item{cart.count > 1 ? "s" : ""} · <span className="font-semibold tabular-nums">{money(cart.subtotalCents)}</span></p>
              <Link href={checkoutPath} className="menu-checkout-link">Continue to checkout <ArrowRight size={15} aria-hidden="true" /></Link>
            </div>
          </div>
        )}
      </div>
    </PublicLayout>
  );
}

export default Menu;
