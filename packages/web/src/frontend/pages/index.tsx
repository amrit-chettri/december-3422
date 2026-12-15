import { ArrowRight, Check, CreditCard, MapPin, Phone, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { Link } from "wouter";
import { storefrontCheckout, storefrontMenu, useStorefrontId } from "../lib/storefront";
import { useRestaurant } from "../queries/public";
import { PublicLayout } from "../components/public-layout";
import { restaurantDisplayName } from "../lib/restaurant-name";

const photos = {
  momo: "/images/momo.webp",
  kothey: "/images/momo-kothey.jpg",
  thali: "/images/dal-bhat-set.jpg",
  feast: "/images/himalayan-table.webp",
};

const specialties = [
  {
    name: "Chef’s Signature Himalayan Thali",
    description: "Lentils, seasonal vegetables, rice, house pickle, and warming spices.",
    label: "Chef’s special",
    image: photos.thali,
    alt: "A traditional Nepali Dal Bhat Thali with rice, lentils, greens, and vegetables",
  },
  {
    name: "Smoked Jhol Momo",
    description: "Juicy dumplings served with a rich, spiced Himalayan broth.",
    label: "House favorite",
    image: photos.momo,
    alt: "Steamed momos served fresh in a bamboo basket",
  },
  {
    name: "Sizzling Kothey Momo",
    description: "Pan-seared dumplings with crisp golden bottoms and house achar.",
    label: "Fresh from the pan",
    image: photos.kothey,
    alt: "Golden pan-seared momos and dumplings on a serving plate",
  },
  {
    name: "Traditional Himalayan Feast (For 2)",
    description: "A generous spread of Nepali favorites, made for sharing.",
    label: "Perfect for sharing",
    image: photos.feast,
    alt: "A table set with Himalayan curries, rice, and fresh herbs",
  },
];

function Home() {
  const restaurant = useRestaurant();
  const restaurantId = useStorefrontId();
  const menuPath = storefrontMenu(restaurantId);
  const checkoutPath = storefrontCheckout(restaurantId);
  const r = restaurant.data;
  const contactPhone = r?.phone?.replace(/[^\d+]/g, "");
  const phoneHref = contactPhone && /\d/.test(contactPhone) ? `tel:${contactPhone}` : undefined;

  return (
    <PublicLayout>
      <div className="home-page">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <p className="home-kicker">Fresh from our kitchen</p>
            <h1 id="home-title">{restaurantDisplayName(r?.name) ?? "Mounoon"}</h1>
            <p className="home-hero-tagline">{r?.tagline || "Handmade momos, fragrant curries and spices from the roof of the world."}</p>
            <p className="home-hero-description">
              Order for your table or takeaway. Browse the menu, choose your favorites, and send your order straight to our kitchen.
            </p>
            <div className="home-hero-actions">
              <Link href={menuPath} className="home-primary-link">See Menu <ArrowRight size={16} aria-hidden="true" /></Link>
              {phoneHref
                ? <a href={phoneHref} className="home-secondary-link"><Phone size={15} aria-hidden="true" />Book a Table</a>
                : <Link href={checkoutPath} className="home-secondary-link"><ShoppingBag size={15} aria-hidden="true" />Order now</Link>}
            </div>
            <div className="home-highlights">
              <span><Check size={13} aria-hidden="true" />Live menu</span>
              <span><Check size={13} aria-hidden="true" />Dine-in or takeaway</span>
              <span><Check size={13} aria-hidden="true" />Easy checkout</span>
            </div>
          </div>
          <div className="home-hero-media">
            <img src="/images/himalayan-table.webp" alt="A table of fragrant curries, rice, and fresh herbs" fetchPriority="high" />
            <div className="home-hero-caption"><span className="home-caption-dot" />Made fresh, shared with joy</div>
          </div>
        </section>

        <section className="home-steps" aria-label="How ordering works">
          <article className="home-step-card">
            <span className="home-step-icon"><UtensilsCrossed size={17} aria-hidden="true" /></span>
            <span><strong><i>1.</i> Scan Table QR</strong><small>View the menu instantly, no app download needed.</small></span>
          </article>
          <article className="home-step-card">
            <span className="home-step-icon"><ShoppingBag size={17} aria-hidden="true" /></span>
            <span><strong><i>2.</i> Customize &amp; Order</strong><small>Choose your favorites and send them to our kitchen.</small></span>
          </article>
          <article className="home-step-card">
            <span className="home-step-icon"><CreditCard size={17} aria-hidden="true" /></span>
            <span><strong><i>3.</i> Pay &amp; Relax</strong><small>Follow your order and settle your bill at the table.</small></span>
          </article>
        </section>

        <section className="home-specialties" aria-labelledby="specialties-title">
          <div className="home-specialties-heading">
            <div>
              <p className="home-kicker">From our kitchen</p>
              <h2 id="specialties-title">Signature dishes &amp; sharing feasts</h2>
            </div>
            <p>Fresh Himalayan favorites, prepared with care and made to be enjoyed together.</p>
          </div>
          <div className="home-dish-grid">
            {specialties.map((dish) => (
              <article className="home-dish-card" key={dish.name}>
                <div className="home-dish-photo">
                  <img src={dish.image} alt={dish.alt} loading="lazy" decoding="async" />
                  <span>{dish.label}</span>
                </div>
                <div className="home-dish-info">
                  <h3 className="home-dish-name">{dish.name}</h3>
                  <p>{dish.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {r?.address && <p className="home-location"><MapPin size={14} aria-hidden="true" />{r.address}{r.phone && <><span>·</span><Phone size={13} aria-hidden="true" />{r.phone}</>}</p>}
      </div>
    </PublicLayout>
  );
}

export default Home;
