import { Link, useHydrated } from '@tanstack/react-router';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { getPastRuns } from '@/lib/past-runs.functions';
import { RUN_REPORT_NOTES } from '@/content/run-reports';
import { occurrenceDateLong } from '@/lib/run-schedule';

export function PastRunsArchive() {
  const hydrated = useHydrated();
  const fetchRuns = useServerFn(getPastRuns);
  const archive = useInfiniteQuery({
    queryKey: ['past-run-schedule'],
    initialPageParam: undefined as number | undefined,
    queryFn: ({ pageParam }) => fetchRuns({ data: pageParam === undefined ? {} : { before: pageParam } }),
    getNextPageParam: (page) => page.nextBefore ?? undefined,
    enabled: hydrated,
    staleTime: 60_000,
  });
  const runs = archive.data?.pages.flatMap((page) => page.runs) ?? [];

  return (
    <section id="past-runs" aria-labelledby="past-runs-title" className="scroll-mt-20 border-t border-foreground/15 px-5 py-14 sm:px-12 md:py-20 lg:px-24">
      <div className="mx-auto max-w-[1180px]">
        <p className="eyebrow mb-4">The Saturdays before this one</p>
        <h2 id="past-runs-title" className="display-condensed uppercase text-5xl sm:text-7xl">Past runs</h2>
        <p className="mt-5 max-w-2xl text-foreground/80 leading-relaxed">
          One Saturday at a time. Dates come from the run schedule, not attendance records.
          Conditions and photos appear when a run note is available.
        </p>
        {archive.isPending ? <p role="status" className="mt-8 text-foreground/75">Loading past runs...</p> : null}
        {archive.isError ? (
          <div role="alert" className="mt-8">
            <p>Past runs could not load.</p>
            <button type="button" onClick={() => archive.refetch()} className="mt-3 min-h-12 underline underline-offset-4">Try again</button>
          </div>
        ) : null}
        <ol className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {runs.map((run) => {
            const note = RUN_REPORT_NOTES[run.runNumber];
            return (
              <li key={run.id} className="min-w-0 border border-foreground/20">
                {note?.photo ? (
                  <img src={note.photo} alt={note.photoAlt ?? `GRYT Run #${run.runNumber}`} loading="lazy" width={720} height={480} className="aspect-[3/2] w-full object-cover" />
                ) : (
                  <div className="flex aspect-[3/2] items-end bg-blue-tint p-6">
                    <div><p className="display-condensed text-6xl">#{run.runNumber}</p><p className="mt-3 text-sm text-foreground/75">No dated photos on file.</p></div>
                  </div>
                )}
                <div className="p-6">
                  <h3 className="text-xl font-bold">GRYT Run #{run.runNumber}</h3>
                  <time dateTime={run.localDate} className="mt-2 block text-sm text-foreground/80">{occurrenceDateLong(run)}, {run.localDate.slice(0, 4)}</time>
                  {note?.headline ? <p className="mt-4 font-semibold">{note.headline}</p> : null}
                  <dl className="mt-5 space-y-3 text-sm">
                    <div><dt className="eyebrow">Pace</dt><dd className="mt-1">{note?.pace ?? 'All paces welcome. Actual paces not recorded.'}</dd></div>
                    <div><dt className="eyebrow">Weather</dt><dd className="mt-1">{note?.weather ?? 'Not recorded.'}</dd></div>
                  </dl>
                  <Link to="/runs/$number" params={{ number: String(run.runNumber) }} className="mt-6 inline-flex min-h-12 items-center font-bold text-sm underline underline-offset-4">Run #{run.runNumber} details</Link>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-8 flex flex-wrap items-center gap-6">
          {archive.hasNextPage ? <button type="button" onClick={() => archive.fetchNextPage()} disabled={archive.isFetchingNextPage} className="min-h-12 border border-foreground px-6 text-sm font-bold uppercase tracking-wider disabled:opacity-50">{archive.isFetchingNextPage ? 'Loading older runs...' : 'Show older runs'}</button> : null}
          <Link to="/runs" className="inline-flex min-h-12 items-center text-sm underline underline-offset-4">Run reports</Link>
        </div>
      </div>
    </section>
  );
}