import { ACTIVE_WAIVER_SEASON } from '@/lib/waiver-season'
import type { RosterEntry, RosterWaiver } from './types'

/**
 * What the roster page shows for one runner. Tolerates a reply from an older
 * server (no `pastWaiver`, `waiver` of any season) during a deploy: only a
 * signature whose own season is the active one counts as on file.
 */
export function rosterWaiverView(
  row: Pick<RosterEntry, 'waiver'> & { pastWaiver?: RosterWaiver | null },
  season = ACTIVE_WAIVER_SEASON,
): { current: RosterWaiver | null; past: RosterWaiver | null } {
  const current = row.waiver && row.waiver.season === season ? row.waiver : null
  const past = row.pastWaiver ?? (row.waiver && row.waiver.season < season ? row.waiver : null)
  return { current, past }
}
