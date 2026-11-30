import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAdminAccess } from "@/lib/checkin/admin-client";

function SignIn() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMsg("");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: window.location.href },
    });
    if (error) {
      setStatus("error");
      setMsg(error.message);
      return;
    }
    setStatus("sent");
  }

  return (
    <div className="max-w-md px-6 sm:px-12 py-16">
      <p className="eyebrow eyebrow-blue">Admin sign-in</p>
      <h1 className="display-condensed text-3xl mt-2">Magic link required</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Saturday check-in is private. Sign in with an admin email and we'll send a one-time link.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-3">
        <label htmlFor="checkin-email" className="sr-only">
          Admin email
        </label>
        <input
          id="checkin-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@grytrunclub.com"
          className="w-full bg-background border border-foreground/10 px-3 py-3 text-base text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-blue"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="bg-blue text-ink px-4 py-3 text-sm font-medium uppercase tracking-wider disabled:opacity-50"
        >
          {status === "sending" ? "Sending…" : "Send magic link"}
        </button>
        {status === "sent" && <p className="text-xs text-foreground">Check your inbox.</p>}
        {status === "error" && <p className="text-xs text-red-700">{msg}</p>}
      </form>
    </div>
  );
}

/** Renders children only for a signed-in admin; otherwise the same sign-in / denial as before. */
export function CheckinAdminGate({ children }: { children: React.ReactNode }) {
  const access = useAdminAccess();
  if (access === "loading") {
    return (
      <main className="min-h-screen bg-background text-foreground px-6 py-16 text-sm text-muted-foreground">
        Checking access…
      </main>
    );
  }
  if (access === "out") {
    return (
      <main className="min-h-screen bg-background text-foreground">
        <SignIn />
      </main>
    );
  }
  if (access === "denied") {
    return (
      <main className="min-h-screen bg-background text-foreground px-6 py-16">
        <h1 className="display-condensed text-3xl">No access</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          That account is not on the GRYT admin list.
        </p>
        <button
          type="button"
          onClick={() => supabase.auth.signOut()}
          className="mt-6 border border-foreground/20 px-4 py-2 text-sm uppercase tracking-wider"
        >
          Sign out
        </button>
      </main>
    );
  }
  return <>{children}</>;
}
