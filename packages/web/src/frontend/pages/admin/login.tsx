import { useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { Link, Redirect } from "wouter";
import { authClient, isAdmin } from "../../lib/auth";
import { normalizePhone, isValidPhone } from "../../../shared/phone";
import { RestaurantAuthLayout } from "../../components/restaurant-auth-layout";
import { Btn, ErrorBox, Field, Input, Loading, SecretField } from "../../components/kit";
import { storefrontMenuFromSearch } from "../../lib/storefront";

export default function AdminLogin() {
  const session = authClient.useSession();
  const [byEmail, setByEmail] = useState(false);
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const customerMenuHref = storefrontMenuFromSearch(window.location.search);

  if (session.isPending) return <Loading label="Checking access…" />;
  if (isAdmin(session.data?.user)) return <Redirect to="/admin" />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const phoneNumber = normalizePhone(identity);
    if (!byEmail && !isValidPhone(phoneNumber)) return setError("Enter a valid phone number (7 to 15 digits).");
    setBusy(true);
    try {
      const result = byEmail
        ? await authClient.signIn.email({ email: identity.trim().toLowerCase(), password })
        : await authClient.signIn.phoneNumber({ phoneNumber, password });
      if (result.error) {
        setError(result.error.status === 429 ? "Too many attempts. Try again shortly." : `${byEmail ? "Email" : "Phone number"} or password is incorrect.`);
        return;
      }
      const user = result.data?.user as { role?: string } | undefined;
      if (!isAdmin(user)) {
        await authClient.signOut();
        setError("This account does not have administrator access.");
        return;
      }
      window.location.assign("/admin");
    } catch {
      setError("Could not sign in. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <RestaurantAuthLayout variant="login" title="Staff Sign In" subtitle="Access your restaurant dashboard, orders, and bills." customerMenuHref={customerMenuHref}>
      <form onSubmit={submit} className="auth-login-form">
        <Field label={byEmail ? "Email" : "Phone number"}>
          <Input type={byEmail ? "email" : "tel"} required autoComplete="username" placeholder={byEmail ? "you@example.com" : "+977 98X-XXXXXXX"} value={identity} onChange={(e) => setIdentity(e.target.value)} />
        </Field>
        <div className="auth-password-field">
          <SecretField label="Password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <Link href="/admin/recover" className="auth-link">Forgot password?</Link>
        </div>
        {error && <ErrorBox message={error} />}
        <Btn type="submit" disabled={busy} className="auth-submit">{busy ? "Signing in…" : <>Sign in to Dashboard <ArrowRight size={16} aria-hidden="true" /></>}</Btn>
      </form>
      <div className="auth-divider"><span>Or sign in with</span></div>
      <button type="button" className="auth-email-toggle" onClick={() => { setByEmail(!byEmail); setIdentity(""); setError(""); }}>
        <Mail size={15} aria-hidden="true" />{byEmail ? "Use phone number instead" : "Use email address instead"}
      </button>
      <div className="auth-new-account"><span>New to RestoFlow?</span><Link href="/admin/signup">Register Your Restaurant</Link></div>
    </RestaurantAuthLayout>
  );
}
