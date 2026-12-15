import { useState, type ReactNode } from "react";
import { Link } from "wouter";
import { BarChart3, Check, Clock3, Flame, Headset, Layers, QrCode, UtensilsCrossed, Waves } from "lucide-react";

function Sparkline() {
  return (
    <svg className="h-9 w-28 overflow-visible" viewBox="0 0 112 36" fill="none" aria-label="Revenue growth">
      <defs><linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="36" gradientUnits="userSpaceOnUse"><stop stopColor="#E86A33" stopOpacity="0.24" /><stop offset="1" stopColor="#E86A33" stopOpacity="0" /></linearGradient></defs>
      <path d="M2 28 C16 26 22 18 36 20 C50 22 56 12 70 14 C84 16 92 6 110 4 L110 34 L2 34 Z" fill="url(#sparkFill)" />
      <path d="M2 28 C16 26 22 18 36 20 C50 22 56 12 70 14 C84 16 92 6 110 4" stroke="#E86A33" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="110" cy="4" r="3.5" fill="#E86A33" stroke="#fff" strokeWidth="1.5" />
    </svg>
  );
}

function QrMark() {
  return (
    <svg className="h-14 w-14 text-slate-900" viewBox="0 0 100 100" fill="currentColor" aria-label="Table 04 QR code">
      <path d="M8 8h26v26H8V8zm4 4v18h18V12H12zm4 4h10v10H16V16zM66 8h26v26H66V8zm4 4v18h18V12H70zm4 4h10v10H74V16zM8 66h26v26H8V66zm4 4v18h18V70H12zm4 4h10v10H16V74z" />
      <rect x="41" y="41" width="18" height="18" rx="3" fill="#E86A33" /><rect x="42" y="10" width="16" height="7" /><rect x="42" y="23" width="8" height="10" /><rect x="10" y="43" width="18" height="7" /><rect x="14" y="54" width="14" height="6" /><rect x="68" y="43" width="20" height="7" /><rect x="72" y="54" width="12" height="7" /><rect x="43" y="68" width="14" height="8" /><rect x="43" y="81" width="18" height="9" /><rect x="68" y="68" width="10" height="22" /><rect x="82" y="74" width="8" height="16" />
    </svg>
  );
}

function Showcase() {
  const [tab, setTab] = useState<"kitchen" | "floor" | "sales">("kitchen");
  const tabClass = (active: boolean) => `rounded-lg px-2.5 py-1 cursor-pointer transition-all ${active ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`;

  return (
    <div className="relative mt-10 pt-3 pb-9 pl-12 xl:mt-14">
      <div className="relative overflow-hidden rounded-3xl border border-slate-200/95 bg-[linear-gradient(160deg,#F8FAFC_0%,#F1F5F9_48%,#FFFFFF_100%)] ring-1 ring-white/80 shadow-[0_34px_70px_-16px_rgba(28,25,23,.24),0_16px_32px_-10px_rgba(232,106,51,.14)]">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 bg-slate-100/90 px-4 py-3">
          <div className="flex items-center gap-2.5"><div className="flex gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" /><span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" /></div><div className="h-3.5 w-px bg-slate-200" /><div className="flex items-center gap-1.5"><span className="grid h-5 w-5 place-items-center rounded-md bg-[#E86A33]/15 text-[#E86A33]"><Layers size={12} /></span><span className="text-xs font-bold text-slate-800">Command Center</span></div></div>
          <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-200/60 p-0.5 text-[11px] font-semibold"><button type="button" className={tabClass(tab === "kitchen")} onClick={() => setTab("kitchen")}>Kitchen Queue</button><button type="button" className={tabClass(tab === "floor")} onClick={() => setTab("floor")}>Floor &amp; QR</button><button type="button" className={tabClass(tab === "sales")} onClick={() => setTab("sales")}>Daily Sales</button></div>
        </div>

        <div className="space-y-3.5 p-4">
          {tab === "kitchen" && (
            <div className="fade-slide-in space-y-3">
              <div className="flex items-center justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Kitchen Tickets (3)</span><span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Auto-Sync On</span></div>
              <div className="grid grid-cols-2 gap-3">
                <Ticket table="Table 04" tone="orange" qr="QR Order" time="03:42" items={[["2× Steamed Chicken Momo", "Spicy"],["1× Masala Tea", "Less sugar"]]} status="Preparing on station" statusTone="amber" amount="NPR 520" />
                <Ticket table="Table 07" tone="blue" qr="Paid QR" time="Ready" items={[["1× Himalayan Thali Set", "Veg"],["1× Sweet Cardamom Lassi", "Chilled"]]} status="Dispatched to runner" statusTone="emerald" amount="NPR 530" />
              </div>
            </div>
          )}
          {tab === "floor" && <div className="fade-slide-in space-y-3"><div className="flex items-center justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Main Dining Floor (8 Tables)</span><div className="flex gap-2 text-[10px] font-semibold"><span className="text-emerald-700">● 3 Open</span><span className="text-[#E86A33]">● 4 Active</span><span className="text-[#1D4ED8]">● 1 Settling</span></div></div><div className="grid grid-cols-4 gap-2">{[["T-01","NPR 1,240","orange"],["T-02","Available","green"],["T-03","NPR 860","orange"],["T-04","QR Paying","blue"],["T-05","Available","green"],["T-06","NPR 2,150","orange"],["T-07","NPR 530","orange"],["T-08","Available","green"]].map(([table, value, tone]) => <div key={table} className={`rounded-xl border p-2.5 text-center ${tone === "green" ? "border-emerald-200 bg-emerald-50" : tone === "blue" ? "border-blue-200 bg-blue-50" : "border-[#E86A33]/30 bg-[#E86A33]/10"}`}><p className="text-[11px] font-extrabold text-slate-900">{table}</p><p className={`text-[9px] font-semibold ${tone === "green" ? "text-emerald-700" : tone === "blue" ? "text-[#1D4ED8]" : "text-[#E86A33]"}`}>{value}</p></div>)}</div></div>}
          {tab === "sales" && <div className="fade-slide-in space-y-3"><div className="flex items-center justify-between"><span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Payment Channel Breakdown</span><span className="text-[11px] font-semibold text-slate-600">68 Orders Completed</span></div><div className="grid grid-cols-3 gap-2.5"><MetricSales label="Instant QR Pay" amount="NPR 31,400" detail="73.2% share" /><MetricSales label="Counter / Cash" amount="NPR 11,450" detail="26.8% share" /><MetricSales label="Avg. Ticket Size" amount="NPR 630" detail="+NPR 45 vs avg" /></div></div>}

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6DFD5] bg-[#FAF8F5] py-2.5 pl-14 pr-3.5"><div><div className="flex items-center gap-1.5"><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Live Daily Revenue</span><span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">+14.2%</span></div><p className="mt-0.5 text-lg font-extrabold tracking-tight text-slate-900">NPR 42,850</p></div><Sparkline /></div>
        </div>
      </div>

      <div className="absolute bottom-0 -left-3 z-10 w-[112px] rounded-2xl border border-stone-300/95 bg-[#FCF9F3] p-2.5 text-center shadow-[0_14px_30px_-8px_rgba(28,25,23,.16)]"><div className="mb-1 inline-flex rounded-full bg-[#E86A33]/10 px-2 py-0.5 text-[9px] font-bold text-[#E86A33]">Table 04</div><div className="mx-auto w-fit rounded-xl border border-stone-200 bg-white p-1.5 shadow-sm"><QrMark /></div><p className="mt-1.5 text-[9px] font-extrabold tracking-tight text-slate-800">Scan to Order &amp; Pay</p></div>
      <div className="absolute -right-1 bottom-1 flex items-center gap-2.5 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 shadow-[0_14px_30px_-8px_rgba(28,25,23,.14)]"><div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-500 text-white shadow-sm"><Check size={16} strokeWidth={3} /></div><div><p className="text-[11px] font-extrabold text-slate-900">NPR 300 • Paid via QR</p><p className="text-[10px] font-medium text-slate-500">Table 04 • Instant Mobile Settlement</p></div></div>
    </div>
  );
}

function Ticket({ table, tone, qr, time, items, status, statusTone, amount }: { table: string; tone: "orange" | "blue"; qr: string; time: string; items: string[][]; status: string; statusTone: "amber" | "emerald"; amount: string }) {
  return <div className="space-y-2 rounded-2xl border border-stone-200/90 bg-[#FCFBF9] p-3"><div className="flex items-center justify-between"><div className="flex items-center gap-1.5"><span className={`rounded-md px-2 py-0.5 text-[10px] font-bold text-white ${tone === "orange" ? "bg-slate-900" : "bg-[#1D4ED8]"}`}>{table}</span><span className={`text-[10px] font-semibold ${tone === "orange" ? "text-[#E86A33]" : "text-emerald-700"}`}>{qr}</span></div><span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${statusTone === "amber" ? "bg-amber-100/80 text-amber-700" : "bg-emerald-100/80 text-emerald-700"}`}>{statusTone === "amber" && <Clock3 size={10} />}{time}</span></div><ul className="space-y-1 text-[11px] font-medium text-slate-700">{items.map(([name, note]) => <li key={name} className="flex justify-between"><span>{name}</span><span className="font-normal text-slate-400">{note}</span></li>)}</ul><div className="flex items-center justify-between border-t border-stone-100 pt-1"><span className={`text-[10px] font-semibold ${statusTone === "amber" ? "text-amber-700" : "text-emerald-700"}`}>{statusTone === "emerald" ? "✓ " : "● "}{status}</span><span className="text-[11px] font-extrabold text-slate-900">{amount}</span></div></div>;
}

function MetricSales({ label, amount, detail }: { label: string; amount: string; detail: string }) {
  return <div className="rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] p-2.5"><p className="text-[10px] font-medium text-slate-500">{label}</p><p className="mt-0.5 text-xs font-extrabold text-slate-900">{amount}</p><span className="text-[9px] font-bold text-emerald-600">{detail}</span></div>;
}

export function RestaurantAuthLayout({ variant, title, subtitle, children }: { variant: "login" | "signup"; title: string; subtitle: string; children: ReactNode }) {
  const isSignup = variant === "signup";
  const hero = isSignup ? "Launch your restaurant on RestoFlow in under 3 minutes." : "Run your floor, kitchen, and QR payments in real time.";
  return (
    <div className="topo-canvas flex min-h-screen flex-col text-slate-900 antialiased selection:bg-[#E86A33]/15 selection:text-[#E86A33]">
      <header className="relative z-30 h-16 bg-white/95 backdrop-blur-md sm:h-[72px]"><div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10"><Link href="/" className="group flex items-center gap-2.5" aria-label="RestoFlow home"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E86A33] text-white shadow-sm transition-transform group-hover:scale-105"><Waves size={20} strokeWidth={2.4} /></span><span className="font-display text-lg font-bold tracking-tight text-slate-900 sm:text-xl">RestoFlow</span></Link><a href="mailto:support@restoflow.com" className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-[#FAF8F5] hover:text-[#1D4ED8] sm:text-sm"><Headset size={16} className="text-[#E86A33]" /><span>Customer Support</span></a></div></header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-4 sm:px-6 sm:py-6 lg:px-10 lg:py-8"><div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        <section className="auth-showcase-left relative space-y-6 lg:col-span-6">
          <div className="relative space-y-3.5 overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white/95 p-4 shadow-[0_12px_32px_-12px_rgba(28,25,23,.08)] sm:p-5 lg:hidden"><div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#E86A33]/10 blur-2xl" /><h2 className="font-display text-lg font-extrabold leading-snug tracking-tight text-slate-900 sm:text-xl">{isSignup ? "Launch your restaurant in under 3 minutes." : hero}</h2><div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5"><span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"><QrCode size={14} className="text-[#E86A33]" />Instant QR Menu &amp; Pay</span><span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"><Flame size={14} className="text-amber-600" />&lt; 45s Kitchen Sync</span><span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] px-2.5 py-1.5 text-[11px] font-semibold text-slate-700"><BarChart3 size={14} className="text-[#1D4ED8]" />Live Sales &amp; Tables</span></div></div>

          <div className="hidden lg:block"><div className="relative mb-6 max-w-xl lg:mb-8"><h1 className="font-display text-[36px] font-extrabold leading-[1.13] tracking-tight text-slate-900 xl:text-[40px]">{hero}</h1></div><div className="relative max-w-[560px]"><Showcase /><div className="grid grid-cols-3 gap-3"><div className="rounded-2xl border border-slate-200/95 p-3.5 shadow-[0_20px_38px_-12px_rgba(28,25,23,.18)] ring-1 ring-white/80"><p className="font-display text-base font-extrabold text-slate-900">&lt; 45 sec</p><p className="mt-0.5 text-[11px] font-medium text-slate-500">Order-to-Kitchen Sync</p></div><div className="rounded-2xl border border-slate-200/95 p-3.5 shadow-[0_20px_38px_-12px_rgba(28,25,23,.18)] ring-1 ring-white/80"><p className="font-display text-base font-extrabold text-[#E86A33]">Zero App</p><p className="mt-0.5 text-[11px] font-medium text-slate-500">Instant QR Menu &amp; Pay</p></div><div className="rounded-2xl border border-slate-200/95 p-3.5 shadow-[0_20px_38px_-12px_rgba(28,25,23,.18)] ring-1 ring-white/80"><p className="font-display text-base font-extrabold text-[#1D4ED8]">100% Sync</p><p className="mt-0.5 text-[11px] font-medium text-slate-500">Live Tables &amp; Billing</p></div></div></div></div>
        </section>

        <section className="mx-auto w-full max-w-[520px] lg:col-span-6 lg:ml-auto lg:mr-0">
          <div className="overflow-hidden rounded-3xl border border-[#E6DFD5] bg-white shadow-[0_20px_50px_-15px_rgba(28,25,23,.08)]"><div className="h-1.5 w-full bg-gradient-to-r from-[#E86A33] via-amber-400 to-[#E86A33]" /><div className="px-5 pt-6 sm:px-8"><div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E6DFD5] bg-[#F8F5F0] p-1.5"><Link href="/admin/login" className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold sm:text-sm ${variant === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}><span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#1D4ED8]/10 text-[#1D4ED8]"><UtensilsCrossed size={14} /></span>Sign In</Link><Link href="/admin/signup" className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold sm:text-sm ${variant === "signup" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}><span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-[#E86A33]/10 text-[#E86A33]"><UtensilsCrossed size={14} /></span>Sign Up</Link></div></div><div className="fade-slide-in p-5 sm:p-8"><header className="mb-6 text-center"><div className="inline-flex items-center justify-center gap-2.5"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl border border-[#1D4ED8]/20 bg-blue-100/70 text-[#1D4ED8]">{isSignup ? <UtensilsCrossed size={16} /> : <Waves size={16} />}</span><h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">{title}</h2></div><p className="mt-1.5 text-xs text-slate-500 sm:text-sm">{subtitle}</p></header>{children}</div></div>
        </section>
      </div></main>
    </div>
  );
}
