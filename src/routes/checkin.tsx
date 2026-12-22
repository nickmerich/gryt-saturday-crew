import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { GrytBrand } from "@/components/site/BrandMarks";

export const Route = createFileRoute("/checkin")({
  head: () => ({
    meta: [
      { title: "Check in at the run · GRYT Run Club" },
      {
        name: "description",
        content:
          "Scan-to-check-in for the GRYT Run Club Saturday run at 212 Valley Brook Road, McMurray. Type your name to mark yourself here.",
      },
      { name: "robots", content: "noindex,nofollow" },
      // The scanned code is in the URL; never pass it on to another site.
      { name: "referrer", content: "no-referrer" },
      { property: "og:title", content: "Check in at the run · GRYT Run Club" },
      {
        property: "og:description",
        content: "Mark yourself here at the Saturday GRYT run.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SelfCheckin,
  errorComponent: () => (
    <Shell>
      <p className="text-base text-foreground">
        Something went wrong. Scan the code again, or sign the clipboard and you are still counted.
      </p>
    </Shell>
  ),
  notFoundComponent: () => (
    <Shell>
      <p className="text-base text-foreground">Page not found.</p>
    </Shell>
  ),
});

const STORAGE_KEY = "gryt-checkin-form";

function Shell({ children, runNumber }: { children: React.ReactNode; runNumber?: number | null }) {
  return (
    <main className="min-h-screen bg-background text-foreground px-5 py-8">
      <div className="mx-auto w-full max-w-sm">
        <GrytBrand />
        <p className="eyebrow eyebrow-blue mt-6">
          {runNumber
            ? `GRYT Run #${runNumber} · Saturday 7:00 AM`
            : "GRYT Run Club · Saturday 7:00 AM"}
        </p>
        <h1 className="display-condensed text-5xl mt-2 leading-none">CHECK IN</h1>
        <div className="mt-5">{children}</div>
      </div>
    </main>
  );
}

type Reason =
  | "expired"
  | "not-run-day"
  | "outside-window"
  | "invalid"
  | "busy"
  | "unavailable"
  | "confirm"
  | "offline";

const CLIPBOARD = "Sign the clipboard and you are still counted.";

function reasonText(reason: Reason, fallback?: string): string {
  switch (reason) {
    case "offline":
      return `Could not reach us. ${CLIPBOARD}`;
    case "expired":
      return `That code has expired. Scan the sign again, or ${CLIPBOARD.toLowerCase()}`;
    case "not-run-day":
      return "There is no run to check in to right now. GRYT runs Saturdays at 7:00 AM, 212 Valley Brook Road, McMurray.";
    case "outside-window":
      return "The trailhead sign works from 6:00 to 10:00 AM on run day.";
    case "confirm":
      return "We could not confirm this check-in here. Find the person with the clipboard and they will sort it out.";
    case "busy":
    case "unavailable":
      return fallback || `Check-in is having trouble. ${CLIPBOARD}`;
    default:
      return fallback || "That did not save. Try again.";
  }
}

function Notice({ tone, children }: { tone: "warn" | "error"; children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className={`border-l-4 px-4 py-3 text-base text-foreground ${
        tone === "error" ? "border-red-700 bg-red-50" : "border-amber-500 bg-amber-50"
      }`}
    >
      {children}
    </div>
  );
}

function SelfCheckin() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [firstTimer, setFirstTimer] = useState<boolean | null>(null);
  const [broughtBy, setBroughtBy] = useState("");
  const [remembered, setRemembered] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [reason, setReason] = useState<Reason | null>(null);
  const [message, setMessage] = useState("");
  const [claimProblem, setClaimProblem] = useState<Reason | null>(null);
  const [result, setResult] = useState<{
    firstName: string;
    runNumber: number;
    firstTimer: boolean;
    answersSaved: boolean;
  } | null>(null);
  const [runNumber, setRunNumber] = useState<number | null>(null);

  const creds = useRef<{ code?: string; dayCode?: string; ticket?: string }>({});
  const [hasCode, setHasCode] = useState<boolean | null>(null);

  // Swap the scanned code for a longer-lived ticket straight away, and keep
  // whatever the runner typed so a rescan never means retyping.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("c") ?? "";
    const dayCode = params.get("s") ?? "";
    creds.current = { ...(code ? { code } : {}), ...(dayCode ? { dayCode } : {}) };
    setHasCode(Boolean(code || dayCode));
    // Take the code out of the address bar so it is not shared or bookmarked.
    if (code || dayCode) window.history.replaceState(null, "", window.location.pathname);
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      if (typeof saved.name === "string") setName(saved.name);
      if (typeof saved.contact === "string") setContact(saved.contact);
      if (saved.checkedInBefore === true) {
        setRemembered(true);
        setFirstTimer(false);
      }
    } catch {
      // Storage can be blocked (private mode). The form still works.
    }
    if (!code && !dayCode) return;
    fetch("/api/public/checkin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ claim: true, ...creds.current }),
    })
      .then(async (r) => {
        const b = await r.json();
        if (typeof b.ticket === "string") {
          creds.current = { ...creds.current, ticket: b.ticket };
          if (typeof b.runNumber === "number") setRunNumber(b.runNumber);
        } else if (typeof b.reason === "string") {
          setClaimProblem(b.reason as Reason);
        }
      })
      // No signal yet: the code is still kept and sent again on submit.
      .catch(() => {});
  }, []);

  function remember(extra: Record<string, unknown> = {}) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...saved, name, contact, ...extra }));
    } catch {
      // Storage can be blocked (private mode). The form still works.
    }
  }

  function forget() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be blocked (private mode). The form still works.
    }
    setName("");
    setContact("");
    setBroughtBy("");
    setRemembered(false);
    setFirstTimer(null);
    setState("idle");
    setReason(null);
    setMessage("");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (firstTimer === null) {
      setState("error");
      setReason("invalid");
      setMessage('Tap Yes or No for "First time with GRYT?".');
      return;
    }
    setState("sending");
    setReason(null);
    setMessage("");
    try {
      const response = await fetch("/api/public/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...creds.current,
          name,
          contact,
          firstTimer,
          broughtBy: broughtBy.trim() || null,
        }),
      });
      const body = await response.json();
      if (!response.ok) {
        setState("error");
        setReason((body.reason as Reason) || "invalid");
        setMessage(body.error || "");
        return;
      }
      remember({ checkedInBefore: true });
      setResult({
        firstName: body.firstName,
        runNumber: body.runNumber,
        firstTimer: Boolean(body.firstTimer),
        answersSaved: body.answersSaved !== false,
      });
      setState("done");
    } catch {
      setState("error");
      setReason("offline");
    }
  }

  if (state === "done" && result) {
    return (
      <Shell runNumber={result.runNumber}>
        <div className="border-2 border-blue bg-blue-tint px-5 py-6">
          <p className="display-condensed text-5xl text-foreground leading-none">YOU'RE IN</p>
          <p className="mt-3 text-lg text-foreground">
            Thanks {result.firstName}. You're counted for Run #{result.runNumber}.
          </p>
          {result.firstTimer ? (
            <p className="mt-3 text-base text-foreground">
              Welcome to your first GRYT run. Find the person with the clipboard so we can pair you
              with a buddy. Leave no one behind is rule number one, so nobody runs alone today.
            </p>
          ) : (
            <p className="mt-3 text-base text-foreground">
              Go find the crew by the trail map board.
            </p>
          )}
          {!result.answersSaved && (
            <p className="mt-3 text-base text-foreground">
              Your attendance is saved, but your first-time answer did not save. Tell the person
              with the clipboard so they can note it.
            </p>
          )}
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Used to match you to your sign-up and waiver. Never shown publicly.
        </p>
        <p className="mt-2 text-base">
          Not signed the waiver yet?{" "}
          <a href="/waiver" className="underline font-medium text-foreground">
            Sign it here
          </a>
          , it takes a minute.
        </p>
      </Shell>
    );
  }

  const choice = (value: boolean) =>
    `min-h-[56px] flex-1 border-2 text-lg font-semibold uppercase tracking-wider ${
      firstTimer === value
        ? "border-ink bg-ink text-white"
        : "border-foreground/25 bg-background text-foreground"
    }`;

  return (
    <Shell runNumber={runNumber}>
      {claimProblem && (
        <div className="mb-4">
          <Notice tone="warn">{reasonText(claimProblem)}</Notice>
        </div>
      )}
      {hasCode === false && (
        <div className="mb-4">
          <Notice tone="warn">
            Scan the trailhead sign or the code on the organiser's phone to open this page.{" "}
            {CLIPBOARD}
          </Notice>
        </div>
      )}
      <p className="text-base text-foreground">
        {remembered
          ? "Welcome back. Check your details and tap the button."
          : "Four quick things and you are counted."}
      </p>
      <form onSubmit={submit} className="mt-4 space-y-5" noValidate>
        <div>
          <label
            htmlFor="checkin-name"
            className="block text-sm font-semibold uppercase tracking-[0.12em] mb-1.5"
          >
            Your name
          </label>
          <input
            id="checkin-name"
            required
            maxLength={80}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-background border-2 border-foreground/20 px-3 py-4 text-lg text-foreground focus:outline-none focus:border-ink"
          />
        </div>
        <div>
          <label
            htmlFor="checkin-contact"
            className="block text-sm font-semibold uppercase tracking-[0.12em] mb-1.5"
          >
            Email or phone
          </label>
          <input
            id="checkin-contact"
            required
            maxLength={254}
            autoComplete="email"
            inputMode="email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@email.com"
            className="w-full bg-background border-2 border-foreground/20 px-3 py-4 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ink"
          />
          <p className="mt-1.5 text-sm text-muted-foreground">
            Used to match you to your sign-up and waiver. Never shown publicly.{" "}
            <a href="/waiver" className="underline font-medium text-foreground">
              Read the waiver
            </a>
          </p>
        </div>
        <fieldset>
          <legend className="block text-sm font-semibold uppercase tracking-[0.12em] mb-1.5">
            First time with GRYT?
          </legend>
          <div className="flex gap-3" role="radiogroup" aria-label="First time with GRYT?">
            <button
              type="button"
              role="radio"
              aria-checked={firstTimer === true}
              onClick={() => setFirstTimer(true)}
              className={choice(true)}
            >
              Yes
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={firstTimer === false}
              onClick={() => setFirstTimer(false)}
              className={choice(false)}
            >
              No
            </button>
          </div>
        </fieldset>
        <div>
          <label
            htmlFor="checkin-brought"
            className="block text-sm font-semibold uppercase tracking-[0.12em] mb-1.5"
          >
            Did someone bring you?{" "}
            <span className="font-normal normal-case tracking-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <input
            id="checkin-brought"
            maxLength={80}
            autoComplete="off"
            value={broughtBy}
            onChange={(e) => setBroughtBy(e.target.value)}
            placeholder="Their name"
            className="w-full bg-background border-2 border-foreground/20 px-3 py-4 text-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-ink"
          />
        </div>
        <button
          type="submit"
          disabled={state === "sending"}
          className="w-full min-h-[60px] bg-blue text-ink border-2 border-ink px-4 py-4 text-lg font-bold uppercase tracking-wider disabled:opacity-60"
        >
          {state === "sending" ? "Checking in…" : "I'm here"}
        </button>
        {state === "error" && reason && <Notice tone="error">{reasonText(reason, message)}</Notice>}
        {remembered && (
          <button type="button" onClick={forget} className="text-sm underline text-foreground">
            Not you? Clear these details
          </button>
        )}
      </form>
    </Shell>
  );
}
