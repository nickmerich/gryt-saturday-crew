import { partnerLogo } from '@/lib/partner-logos'
import { useSuspenseQuery, queryOptions } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { getPartners } from '@/lib/partners.functions'
import { ArrowUpRight, Pause, Play } from 'lucide-react'
import { useState } from 'react'

// Real, approved testimonial only. Leave null until a partner or runner supplies
// a quote and agrees to be named; the block stays hidden while null.
export const HOME_TESTIMONIAL: { quote: string; name: string; org?: string } | null = null

// Shows every approved partner, current and past. Unapproved partners never appear.
// Homepage must never fail because of partners: any error hides the strip.
export const homePartnersQuery = queryOptions({ queryKey: ['partners','home-strip'], queryFn: () => getPartners({ data: {} }).catch(() => []), staleTime: 60000 })

type P = Parameters<typeof partnerLogo>[0] & { name: string }

// Some supplied files carry wide empty margins. Enlarge those inside the card
// so every mark reads at the same size; the artwork itself is untouched.
const FIT: Record<string, string> = {
  'uncommon training': 'scale-[1.7] translate-y-[9%]',
  perplexity: 'scale-[1.3]',
  smartwater: 'scale-[1.2]',
}

function Card({ p, dup }: { p: P; dup?: boolean }) {
  const logo = partnerLogo(p)
  const [failed, setFailed] = useState(false)
  return (
    <li aria-hidden={dup || undefined} className={`shrink-0 px-2 sm:px-3${dup ? ' motion-reduce:hidden' : ''}`}>
      <div className="group flex h-24 w-40 items-center justify-center overflow-hidden bg-paper p-4 sm:h-28 sm:w-52 sm:p-5">
        {logo && !failed ? (
          <img
            src={logo}
            alt={dup ? '' : p.name}
            width={208}
            height={112}
            loading="eager"
            fetchPriority="low"
            decoding="async"
            onError={() => setFailed(true)}
            // A logo that failed before the page became interactive never fires onError.
            ref={(el) => { if (el && el.complete && el.naturalWidth === 0) setFailed(true) }}
            className={`size-full [object-fit:contain] grayscale transition-[filter] duration-200 group-hover:grayscale-0 group-active:grayscale-0 ${FIT[p.name.trim().toLowerCase()] ?? ''}`}
          />
        ) : (
          <span className="text-center font-condensed text-2xl font-bold uppercase leading-[0.95] text-ink sm:text-3xl">{p.name}</span>
        )}
      </div>
    </li>
  )
}

export function PartnersStrip() {
  const { data } = useSuspenseQuery(homePartnersQuery)
  const [paused, setPaused] = useState(false)
  const [touching, setTouching] = useState(false)
  if (!data.length) return null
  const t = HOME_TESTIMONIAL
  // Repeat a short list so one run is always wider than the screen.
  const run: P[] = []
  while (run.length < 10) run.push(...(data as P[]))
  const stopped = paused || touching
  return (
    <section aria-labelledby="partners-strip-title" className="border-b border-foreground/15 bg-background py-12 md:py-16">
      {t && <figure className="mx-auto max-w-[900px] px-5 pb-10 text-center md:pb-14">
        <blockquote className="display-condensed text-3xl leading-[1] text-foreground md:text-5xl">"{t.quote}"</blockquote>
        <figcaption className="eyebrow mt-5 text-foreground">{t.name}{t.org ? ` · ${t.org}` : ''}</figcaption>
      </figure>}
      <div className="px-5 sm:px-12 lg:px-24">
        <h2 id="partners-strip-title" className="display-condensed mx-auto max-w-[1180px] text-[clamp(36px,9vw,64px)] text-foreground">Backed by brands who run with us</h2>
      </div>
      <div
        className="mt-7 overflow-hidden bg-blue py-5 [background-image:none]! motion-reduce:overflow-x-auto md:mt-10 md:py-7"
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
      >
        <ul
          className="marquee-track hover:[animation-play-state:paused] motion-reduce:[animation:none]"
          style={{ animationDuration: `${run.length * 5}s`, ...(stopped ? { animationPlayState: 'paused' } : {}) }}
        >
          {run.map((p, i) => <Card key={`a-${i}`} p={p} dup={i >= data.length} />)}
          {/* Second run makes the loop seamless; hidden from screen readers. */}
          {run.map((p, i) => <Card key={`b-${i}`} p={p} dup />)}
        </ul>
      </div>
      <div className="mt-4 px-5 sm:px-12 lg:px-24"><div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground motion-reduce:hidden"
        >
          {paused ? <Play aria-hidden="true" size={16} /> : <Pause aria-hidden="true" size={16} />}
          {paused ? 'Play partner logos' : 'Pause partner logos'}
        </button>
        <Link to="/partners" className="group ml-auto inline-flex min-h-11 items-center gap-2 font-body text-sm font-semibold text-foreground underline decoration-blue decoration-2 underline-offset-4 transition-colors hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-foreground focus-visible:outline-offset-4">See all partners <ArrowUpRight aria-hidden="true" size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none" /></Link>
      </div></div>
    </section>
  )
}
