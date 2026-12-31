import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GrytBrand } from "@/components/site/BrandMarks";
import { CheckinAdminGate } from "@/components/site/CheckinAdminGate";
import { PrintToolbar } from "@/components/site/PrintToolbar";
import { adminDefaultRunDate, parseRunDate } from "@/lib/checkin/run-dates";
import { runNumberForDate } from "@/lib/run-schedule";

export const Route = createFileRoute("/admin/checkin_/sheet")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({
    date: typeof s.date === "string" && parseRunDate(s.date) ? s.date : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Admin · Paper sign-in sheet · gryt" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: () => (
    <CheckinAdminGate>
      <SheetPage />
    </CheckinAdminGate>
  ),
});

const longFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});
const ROWS = 18;

function SheetPage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/admin/checkin/sheet" });
  const date = search.date ?? adminDefaultRunDate();
  const cell = "border border-ink px-2 align-middle";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <style>{`
        @page { size: letter landscape; margin: 0.35in; }
        @media print {
          .print-hide { display: none !important; }
          html, body { background: #fff !important; }
          .sheet-page { box-shadow: none !important; margin: 0 !important; border: 0 !important; }
        }
      `}</style>
      <PrintToolbar
        date={date}
        onDate={(d) => navigate({ search: { date: d } })}
        hint="Print a few copies in landscape. Bring a pen and a clipboard. Type the names in afterwards from Paper entry."
      />
      {/* Sized for paper; on a phone the preview scrolls sideways instead of breaking the page. */}
      <div className="overflow-x-auto print:overflow-visible">
        <article
          className="sheet-page mx-auto my-6 bg-white text-ink border border-foreground/10 shadow-sm"
          style={{ width: "10.3in", minHeight: "7.8in", padding: "0.25in 0.3in" }}
        >
          <header className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <GrytBrand />
              <div>
                <h1 className="display-condensed text-3xl leading-none">Saturday sign-in</h1>
                <p className="text-[13px] mt-1">
                  GRYT Run #{runNumberForDate(date)} ·{" "}
                  {longFmt.format(new Date(`${date}T12:00:00Z`))} · 7:00 AM · 212 Valley Brook Road,
                  McMurray
                </p>
              </div>
            </div>
            <p className="text-[12px] text-right max-w-[2.6in] leading-snug">
              Print clearly. Email or phone is optional and only used to match you to your sign-up
              and waiver. The run lead keeps this sheet and shreds it after typing it in.
            </p>
          </header>
          <table className="mt-3 w-full border-collapse text-[12px]">
            <thead>
              <tr className="bg-blue-tint">
                <th className={`${cell} w-[0.35in] py-1.5`}>#</th>
                <th className={`${cell} text-left w-[2.6in]`}>First and last name</th>
                <th className={`${cell} text-left w-[2.6in]`}>Email or phone (optional)</th>
                <th className={`${cell} w-[1.15in]`}>First time?</th>
                <th className={`${cell} text-left`}>Who brought you?</th>
                <th className={`${cell} w-[0.75in]`}>Waiver signed</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: ROWS }, (_, i) => (
                <tr key={i} style={{ height: "0.29in" }}>
                  <td className={`${cell} text-center tabular-nums`}>{i + 1}</td>
                  <td className={cell} />
                  <td className={cell} />
                  <td className={`${cell} text-center whitespace-nowrap`}>Yes ☐ &nbsp; No ☐</td>
                  <td className={cell} />
                  <td className={`${cell} text-center`}>☐</td>
                </tr>
              ))}
            </tbody>
          </table>
          <footer className="mt-3 grid grid-cols-4 gap-3 text-[12px]">
            <div className="border-2 border-ink px-2 py-1.5">Headcount: ________</div>
            <div className="border-2 border-ink px-2 py-1.5">Late arrivals: ________</div>
            <div className="border-2 border-ink px-2 py-1.5">Typed in ☐ &nbsp; Date: ______</div>
            <div className="border-2 border-ink px-2 py-1.5">Initials: ________</div>
          </footer>
          <p className="mt-2 text-[11px]">
            Owner use: count everyone at 7:00 AM, then type these names into Paper entry the same
            day. Leave no one behind.
          </p>
        </article>
      </div>
    </div>
  );
}
