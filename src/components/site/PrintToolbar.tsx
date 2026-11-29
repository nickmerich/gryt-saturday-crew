import { Link } from "@tanstack/react-router";
import { recentRunDates } from "@/lib/checkin/run-dates";
import { runNumberForDate } from "@/lib/run-schedule";

const shortFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
});

/** Screen-only controls above a printable page. Hidden when printing. */
export function PrintToolbar({
  date,
  dates,
  onDate,
  hint,
}: {
  date: string;
  dates?: string[];
  onDate: (d: string) => void;
  hint: string;
}) {
  const options = dates ?? recentRunDates(6);
  return (
    <div className="print-hide border-b border-foreground/10 bg-background px-5 py-4 flex flex-wrap items-center gap-3">
      <Link
        to="/admin/checkin"
        className="text-sm uppercase tracking-wider underline text-foreground"
      >
        Back to check-in
      </Link>
      <label htmlFor="print-date" className="text-sm font-semibold uppercase tracking-wider">
        Run
      </label>
      <select
        id="print-date"
        value={date}
        onChange={(e) => onDate(e.target.value)}
        className="bg-background border-2 border-foreground/20 px-3 py-2 text-base text-foreground"
      >
        {options.map((d) => (
          <option key={d} value={d}>
            Run #{runNumberForDate(d)} · Sat {shortFmt.format(new Date(`${d}T12:00:00Z`))}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={() => window.print()}
        className="bg-blue text-ink border-2 border-ink px-4 py-2.5 text-sm font-semibold uppercase tracking-wider"
      >
        Print
      </button>
      <p className="w-full text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}
