import { useState, type FormEvent } from "react";
import { AlertCircle, Check, Eye, EyeOff, Headset, UtensilsCrossed, X } from "lucide-react";
import { Link } from "wouter";
import { RestaurantAuthLayout } from "../../components/restaurant-auth-layout";
import { SecurityQuestionFields, blankQuestions, configuredQuestions } from "../../components/security-question-fields";
import { authClient } from "../../lib/auth";
import { errorMessage } from "../../lib/format";
import { useSignup } from "../../queries/account";

export default function AdminSignup() {
  const signup = useSignup();
  const [questions, setQuestions] = useState(blankQuestions);
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const strengthText = !password ? "Min. 8 chars" : score <= 1 ? "Too short" : score === 2 ? "Fair" : score === 3 ? "Good" : "Strong password";
  const strengthColors = ["bg-rose-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const selected = configuredQuestions(questions);
    if (!String(form.get("name")).trim()) return setError("Please enter the restaurant owner’s full name.");
    if (!String(form.get("restaurant")).trim()) return setError("Please enter your restaurant name.");
    if (String(form.get("phone")).trim().length < 7) return setError("Please enter a valid phone number.");
    if (password.length < 8) return setError("Password must be at least 8 characters long.");
    if (selected.length !== 2) return setError("Choose two different security questions and enter both answers.");
    if (!terms) return setError("Please agree to RestoFlow’s Terms of Service and Privacy Policy.");
    setBusy(true);
    setError("");
    try {
      const result = await signup.mutateAsync({ name: String(form.get("name")), phone: String(form.get("phone")), email: String(form.get("email")), password, restaurantName: String(form.get("restaurant")), questions: selected });
      setCreated(true);
      const signedIn = await authClient.signIn.phoneNumber({ phoneNumber: result.phone, password });
      if (signedIn.error) throw new Error("Your account was created. Sign in with your phone number to continue.");
      window.location.assign("/admin");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <RestaurantAuthLayout variant="signup" title="Register your restaurant" subtitle="Create an owner account and set up password recovery.">
      {!created && <form className="space-y-6" onSubmit={handleSubmit} noValidate>
        <div className="space-y-4 rounded-2xl border border-[#E6DFD5]/80 bg-[#FCFBF9] p-4 sm:border-0 sm:bg-transparent sm:p-0">
          <div className="flex items-center gap-2 sm:hidden"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#E86A33]/15 text-[11px] font-bold text-[#E86A33]">1</span><span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">Restaurant &amp; Owner Details</span><span className="h-px flex-1 bg-[#E6DFD5]/80" /></div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
            <div><label htmlFor="reg-owner" className="mb-2 block text-xs font-semibold text-slate-700 sm:mb-1.5">Owner name</label><input id="reg-owner" name="name" required maxLength={80} autoComplete="name" placeholder="Enter owner full name" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1D4ED8] sm:py-2.5" /></div>
            <div><label htmlFor="reg-restaurant" className="mb-2 block text-xs font-semibold text-slate-700 sm:mb-1.5">Restaurant name</label><input id="reg-restaurant" name="restaurant" required minLength={2} maxLength={100} autoComplete="organization" defaultValue="Himalayan Kitchen" placeholder="e.g. Himalayan Kitchen" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1D4ED8] sm:py-2.5" /></div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-3.5">
            <div><label htmlFor="reg-phone" className="mb-2 block text-xs font-semibold text-slate-700 sm:mb-1.5">Phone number</label><div className="flex overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-[#1D4ED8]"><div className="flex shrink-0 items-center border-r border-slate-200 bg-[#FAF8F5] px-3 sm:px-2.5"><span className="mr-1 text-xs">🇳🇵</span><span className="text-xs font-semibold text-slate-800">+977</span></div><input id="reg-phone" name="phone" type="tel" inputMode="tel" required maxLength={30} autoComplete="tel" placeholder="Enter phone number" className="min-w-0 w-full bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:py-2.5" /></div></div>
            <div><label htmlFor="reg-email" className="mb-2 block text-xs font-semibold text-slate-700 sm:mb-1.5">Email <span className="font-normal text-slate-400">(optional)</span></label><input id="reg-email" name="email" type="email" maxLength={120} autoComplete="email" placeholder="owner@himalayankitchen.com" className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-[#1D4ED8] sm:py-2.5" /></div>
          </div>
          <div><div className="mb-2 flex items-center justify-between gap-2 sm:mb-1.5"><label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700">Password (at least 8 characters)</label><span className={`shrink-0 text-[11px] font-semibold ${score >= 3 ? "text-emerald-600" : score === 2 ? "text-amber-600" : password ? "text-rose-500" : "text-slate-400"}`}>{strengthText}</span></div><div className="relative flex items-center rounded-xl border border-slate-300 bg-white focus-within:border-[#1D4ED8]"><input id="reg-password" name="password" type={passwordVisible ? "text" : "password"} required minLength={8} maxLength={128} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••••••" className="w-full bg-transparent px-3.5 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:py-2.5" /><button type="button" aria-label="Toggle registration password visibility" onClick={() => setPasswordVisible(!passwordVisible)} className="mr-1 p-3 text-slate-400 hover:text-slate-700 sm:p-2.5">{passwordVisible ? <EyeOff size={16} /> : <Eye size={16} />}</button></div><div className="mt-2.5 grid grid-cols-4 gap-2 sm:mt-2 sm:gap-1.5">{[0, 1, 2, 3].map((index) => <div key={index} className={`h-1.5 rounded-full transition-colors sm:h-1 ${password && index < score ? strengthColors[Math.max(0, score - 1)] : "bg-slate-200"}`} />)}</div></div>
        </div>

        <div><div className="mb-1.5 flex items-center gap-2 sm:mb-1"><span className="grid h-5 w-5 place-items-center rounded-full bg-[#1D4ED8]/12 text-[11px] font-bold text-[#1D4ED8] sm:hidden">2</span><h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">Password recovery</h3><span className="h-px flex-1 bg-[#E6DFD5]" /></div><p className="mb-3.5 text-xs leading-relaxed text-slate-500 sm:mb-3 sm:text-[11px]">Choose two different questions. Use answers only you know.</p><div className="rounded-2xl border border-[#E6DFD5] bg-[#FAF8F5] p-4 sm:p-3.5"><SecurityQuestionFields value={questions} onChange={setQuestions} /></div></div>

        <label className="flex cursor-pointer select-none items-start gap-3 py-1 sm:gap-2.5"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 text-[#1D4ED8]" /><span className="text-xs leading-relaxed text-slate-600">I agree to RestoFlow's <button type="button" className="font-semibold text-[#1D4ED8] hover:underline">Terms of Service</button> and <button type="button" className="font-semibold text-[#1D4ED8] hover:underline">Privacy Policy</button>.</span></label>
        {error && <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"><AlertCircle size={16} className="shrink-0 text-rose-500" /><span>{error}</span></div>}
        <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#1D4ED8] px-4 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-blue-800 active:scale-[0.99] disabled:opacity-60"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/15"><UtensilsCrossed size={14} /></span><span>{busy ? "Creating restaurant account..." : "Create Restaurant Account"}</span><Check size={16} /></button>
      </form>}

      {created && error && <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}
      <div className="mt-6 flex flex-col items-stretch justify-between gap-3 border-t border-[#E6DFD5] pt-5 text-xs sm:flex-row sm:items-center sm:gap-2"><Link href="/admin/login" className="w-full rounded-xl border border-[#E6DFD5]/70 bg-[#FAF8F5] px-3 py-2.5 text-center font-semibold text-[#1D4ED8] hover:text-blue-800 hover:underline sm:w-auto sm:border-0 sm:bg-transparent sm:py-1 sm:px-0 sm:text-left">Back to sign in</Link><span className="py-1 text-center text-slate-500 sm:text-right">Need help setting up? <button type="button" onClick={() => setSupportOpen(true)} className="font-semibold text-[#1D4ED8] hover:underline">Contact support</button></span></div>

      {supportOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"><div className="fade-slide-in w-full max-w-md space-y-4 rounded-3xl border border-[#E6DFD5] bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><div className="flex items-center gap-2.5"><div className="grid h-9 w-9 place-items-center rounded-xl bg-[#E86A33]/10 text-[#E86A33]"><Headset size={20} /></div><div><h3 className="font-display text-base font-bold text-slate-900">RestoFlow Onboarding Support</h3><p className="text-xs text-slate-500">24/7 assistance for Himalayan Kitchen &amp; partners</p></div></div><button type="button" aria-label="Close" onClick={() => setSupportOpen(false)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={16} /></button></div><div className="space-y-2.5 text-xs"><div className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] p-3"><span className="font-medium text-slate-600">Kathmandu Support Desk</span><span className="font-bold text-slate-900">+977 01-5550192</span></div><div className="flex items-center justify-between rounded-xl border border-[#E6DFD5] bg-[#FAF8F5] p-3"><span className="font-medium text-slate-600">Email Support</span><span className="font-bold text-[#1D4ED8]">support@restoflow.com</span></div></div><button type="button" onClick={() => setSupportOpen(false)} className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800">Done</button></div></div>}
    </RestaurantAuthLayout>
  );
}
