import { useState, type FormEvent } from "react";
import { Link } from "wouter";
import { RestaurantAuthLayout } from "../../components/restaurant-auth-layout";
import { Btn, ErrorBox, Field, Input, SecretField } from "../../components/kit";
import { SecurityQuestionFields, blankQuestions, configuredQuestions } from "../../components/security-question-fields";
import { authClient } from "../../lib/auth";
import { errorMessage } from "../../lib/format";
import { useSignup } from "../../queries/account";

export default function AdminSignup() {
  const signup = useSignup();
  const [questions, setQuestions] = useState(blankQuestions);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const selected = configuredQuestions(questions);
    if (selected.length !== 2) return setError("Choose two security questions.");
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
      {!created && <form className="auth-signup-form" onSubmit={submit}>
        <Field label="Owner name"><Input name="name" required maxLength={80} autoComplete="name" /></Field>
        <Field label="Restaurant name"><Input name="restaurant" required minLength={2} maxLength={100} autoComplete="organization" /></Field>
        <Field label="Phone number"><Input name="phone" type="tel" required maxLength={30} autoComplete="tel" /></Field>
        <Field label="Email (optional)"><Input name="email" type="email" maxLength={120} autoComplete="email" /></Field>
        <div className="auth-signup-span"><SecretField label="Password (at least 8 characters)" name="password" minLength={8} maxLength={128} required autoComplete="new-password" /></div>
        <div className="auth-signup-span"><SecurityQuestionFields value={questions} onChange={setQuestions} /></div>
        {error && <div className="auth-signup-span"><ErrorBox message={error} /></div>}
        <div className="auth-signup-span"><Btn type="submit" disabled={busy} className="auth-submit">{busy ? "Registering…" : "Register restaurant"}</Btn></div>
      </form>}
      {created && <div className="mt-4">{error ? <ErrorBox message={error} /> : <p>Restaurant registered.</p>}</div>}
      <div className="auth-signup-footer"><Link href="/admin/login">Back to sign in</Link></div>
    </RestaurantAuthLayout>
  );
}
