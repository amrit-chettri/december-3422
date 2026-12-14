import { ArrowRight, Check, Utensils, Waves } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "wouter";

const benefits = [
  "Table QR codes and digital menus",
  "Instant customer mobile payments",
  "Live order management and kitchen display",
  "Custom menu and pricing control",
  "Daily sales and analytics dashboard",
];

function DashboardPreview() {
  return (
    <div className="auth-preview" aria-hidden="true">
      <div className="auth-preview-window">
        <div className="auth-preview-topbar">
          <span className="auth-preview-mark"><Waves size={15} /></span>
          <span className="auth-preview-restaurant">Himalayan Kitchen</span>
          <span className="auth-preview-status">Open</span>
        </div>
        <div className="auth-preview-body">
          <div className="auth-preview-sidebar">
            <span className="auth-preview-active" />
            <span />
            <span />
            <span />
          </div>
          <div className="auth-preview-content">
            <div className="auth-preview-heading">
              <span />
              <span />
            </div>
            <div className="auth-preview-metrics">
              <div><small>Today's sales</small><strong>NRP 42,850</strong></div>
              <div><small>Active orders</small><strong>08</strong></div>
            </div>
            <div className="auth-preview-orders">
              <div><i /><span /><b /></div>
              <div><i /><span /><b /></div>
              <div><i /><span /><b /></div>
            </div>
            <div className="auth-preview-tables">
              {Array.from({ length: 8 }, (_, index) => <span key={index}>{index + 1}</span>)}
            </div>
          </div>
        </div>
      </div>
      <div className="auth-preview-phone">
        <span className="auth-phone-camera" />
        <span className="auth-phone-line" />
        <span className="auth-phone-line short" />
        <span className="auth-phone-button" />
      </div>
      <div className="auth-preview-qr">
        <Utensils size={13} />
        <span>Scan to order</span>
        <span className="auth-qr-pattern" />
      </div>
    </div>
  );
}

export function RestaurantAuthLayout({
  variant,
  title,
  subtitle,
  children,
  customerMenuHref = "/menu",
}: {
  variant: "login" | "signup";
  title: string;
  subtitle: string;
  children: ReactNode;
  customerMenuHref?: string | null;
}) {
  const isSignup = variant === "signup";
  return (
    <div className={`auth-page auth-page-${variant}`}>
      <header className="auth-header">
        <Link href="/" className="auth-brand" aria-label="RestoFlow home">
          <span className="auth-brand-mark"><Waves size={20} aria-hidden="true" /></span>
          <span>RestoFlow</span>
        </Link>
        {customerMenuHref && <span className="auth-header-divider" aria-hidden="true" />}
        {customerMenuHref && <Link href={customerMenuHref} className="auth-restaurant" aria-label="Customer menu">
          <span className="auth-restaurant-copy"><strong>Customer menu</strong><small>Powered by RestoFlow</small></span>
        </Link>}
        <nav className="auth-header-nav" aria-label="Account navigation">
          {customerMenuHref && <Link href={customerMenuHref} className="auth-header-link">
            <span className="auth-nav-desktop-label">Customer menu</span>
            <span className="auth-nav-mobile-label">Menu</span>
          </Link>}
          {isSignup
            ? <Link href="/admin/login" className="auth-header-cta auth-account-switch">
              <span className="auth-nav-desktop-label">Already registered? Sign in</span>
              <span className="auth-nav-mobile-label">Sign in</span>
            </Link>
            : <Link href="/admin/signup" className="auth-header-link auth-account-switch">
              <span className="auth-nav-desktop-label">Register restaurant</span>
              <span className="auth-nav-mobile-label">Sign up</span>
            </Link>}
        </nav>
      </header>

      <main className="auth-main">
        <section className="auth-story" aria-label="Restaurant management features">
          <p className="auth-eyebrow"><span />Built for modern restaurants</p>
          <h1>{isSignup ? "Bring your restaurant to RestoFlow" : "Empower your restaurant operations"}</h1>
          <p className="auth-story-copy">
            {isSignup
              ? "Set up your restaurant management dashboard in minutes. Manage QR digital menus, contactless payments, table orders, and sales tracking."
              : "Live table QR orders, instant contactless payments, custom menus, and real-time sales details at your fingertips."}
          </p>
          <ul className="auth-benefits">
            {benefits.map((benefit) => <li key={benefit}><Check size={16} aria-hidden="true" />{benefit}</li>)}
          </ul>
          <DashboardPreview />
          <p className="auth-trust">Your restaurant operations, all in one place.</p>
        </section>

        <section className="auth-panel" aria-labelledby="auth-title">
          <span className="auth-panel-accent" aria-hidden="true" />
          <h2 id="auth-title">{title}</h2>
          <p className="auth-panel-subtitle">{subtitle}</p>
          {children}
          {customerMenuHref && <Link href={customerMenuHref} className="auth-back-menu"><ArrowRight size={14} aria-hidden="true" />Back to customer menu</Link>}
        </section>
      </main>
      <footer className="auth-footer">© RestoFlow · Restaurant management made simple</footer>
    </div>
  );
}
