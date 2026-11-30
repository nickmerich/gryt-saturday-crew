import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import { GrytBrand } from "@/components/site/BrandMarks";
import { CheckinAdminGate } from "@/components/site/CheckinAdminGate";
import { checkinAuthHeaders } from "@/lib/checkin/admin-client";
import { PrintToolbar } from "@/components/site/PrintToolbar";
import { parseRunDate } from "@/lib/checkin/run-dates";
import { getOccurrence, runNumberForDate } from "@/lib/run-schedule";

export const Route = createFileRoute("/admin/checkin_/sign")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({
    date: typeof s.date === "string" && parseRunDate(s.date) ? s.date : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Admin · Trailhead sign · gryt" },
      { name: "robots", content: "noindex,nofollow" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  component: () => (
    <CheckinAdminGate>
      <SignPage />
    </CheckinAdminGate>
  ),
});

const longFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
});

/** Next few run dates the sign can be printed for (today's or upcoming). */
function upcomingDates(): string[] {
  const first = getOccurrence().localDate;
  const out = [first];
  for (let i = 1; i < 3; i++) {
    const d = new Date(`${out[i - 1]}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + 7);
    out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

function SignPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/checkin/sign" });
  const dates = useMemo(() => {
    const list = upcomingDates();
    if (search.date && !list.includes(search.date)) list.unshift(search.date);
    return list;
  }, [search.date]);
  const date = search.date ?? dates[0]!;
  // The QR image remembers which run it was drawn for, so switching dates
  // never leaves last week's code under this week's header.
  const [qr, setQr] = useState<{ date: string; url: string } | null>(null);

  const { data, error } = useQuery({
    queryKey: ["admin", "checkin-sign", date],
    retry: false,
    queryFn: async () => {
      const response = await fetch(`/api/admin/checkin-sign?date=${encodeURIComponent(date)}`, {
        headers: await checkinAuthHeaders(),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Could not load the sign code.");
      return body as { dayCode: string; localDate: string; runNumber: number };
    },
  });

  useEffect(() => {
    setQr(null);
    if (!data || data.localDate !== date) return;
    let live = true;
    void QRCode.toDataURL(`${window.location.origin}/checkin?s=${data.dayCode}`, {
      width: 900,
      margin: 2,
      errorCorrectionLevel: "M",
      color: { dark: "#000000", light: "#FFFFFF" },
    }).then((url) => {
      if (live) setQr({ date: data.localDate, url });
    });
    return () => {
      live = false;
    };
  }, [data, date]);
  const png = qr && qr.date === date && data?.localDate === date ? qr.url : null;
  const ready = Boolean(png);

  return (
    <div className={`min-h-screen bg-background text-foreground ${ready ? "" : "sign-not-ready"}`}>
      <style>{`
        @page { size: letter portrait; margin: 0.4in; }
        @media print {
          .print-hide { display: none !important; }
          html, body { background: #fff !important; }
          .sign-page { box-shadow: none !important; margin: 0 !important; border: 0 !important; }
          /* Ctrl+P before the code is ready prints a warning, never a sign without a code. */
          .sign-not-ready .sign-page { display: none !important; }
          .sign-not-ready .print-blocked { display: block !important; }
        }
      `}</style>
      <p className="print-blocked hidden p-10 text-2xl font-semibold">
        The check-in code did not load, so there is nothing to print. Go back to the screen and try
        again.
      </p>
      <PrintToolbar
        date={date}
        dates={dates}
        onDate={(d) => navigate({ search: { date: d } })}
        printReady={ready}
        hint={`Print the night before and tape it up at the trailhead. It only works on this run's date, 6:00 to 10:00 AM. The code opens ${typeof window === "undefined" ? "this site" : window.location.host}, so print from grytrunclub.com after publishing, not from a preview.`}
      />
      {error && (
        <p className="print-hide px-5 py-4 text-sm text-red-700">
          {error instanceof Error ? error.message : "Could not load."}
        </p>
      )}
      {/* Sized for paper; on a phone the preview scrolls sideways instead of breaking the page. */}
      <div className="overflow-x-auto print:overflow-visible">
        <article
          className="sign-page mx-auto my-6 bg-white text-ink flex flex-col items-center text-center border border-foreground/10 shadow-sm"
          style={{ width: "7.7in", minHeight: "10.1in", padding: "0.35in 0.45in" }}
        >
          <GrytBrand size="footer" />
          <p className="mt-3 text-[15px] font-semibold uppercase tracking-[0.2em]">
            GRYT Run #{runNumberForDate(date)} · {longFmt.format(new Date(`${date}T12:00:00Z`))} ·
            7:00 AM
          </p>
          <h1 className="display-condensed mt-3 leading-none" style={{ fontSize: "88px" }}>
            CHECK IN HERE
          </h1>
          <div className="mt-4 border-[6px] border-ink bg-white p-2">
            {png ? (
              <img
                src={png}
                alt="Trailhead check-in QR code"
                style={{ width: "4.3in", height: "4.3in" }}
              />
            ) : (
              <div
                className="grid place-items-center text-base"
                style={{ width: "4.3in", height: "4.3in" }}
              >
                {error ? "No code" : "Loading the code…"}
              </div>
            )}
          </div>
          <ol className="mt-5 grid grid-cols-3 gap-4 w-full text-left">
            {[
              ["1", "Open your phone camera and point it at the code."],
              ["2", "Type your name and email or phone."],
              ["3", "Tap First time Yes or No, then I\u2019m here."],
            ].map(([n, t]) => (
              <li key={n} className="border-t-[5px] border-blue pt-2">
                <span className="display-condensed text-4xl leading-none">{n}</span>
                <p className="mt-1 text-[17px] leading-snug font-medium">{t}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-[19px] font-semibold">
            No signal? Sign the clipboard and you are still counted.
          </p>
          <p className="mt-1 text-[15px]">
            First time? Find the person with the clipboard. We will pair you with a buddy.
          </p>
          <p className="mt-auto pt-4 text-[13px] uppercase tracking-[0.16em]">
            212 Valley Brook Road, McMurray · Leave no one behind
          </p>
        </article>
      </div>
    </div>
  );
}
