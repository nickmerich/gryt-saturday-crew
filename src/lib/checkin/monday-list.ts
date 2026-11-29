// The end-of-run outputs: completeness score and the Monday follow-up list.
// Pure functions. The Monday list contains contacts, so it is only ever built
// on the private owner page.
import type { CheckinPerson } from "./types";

export const SCORE_TARGET = 90;

/** Named check-ins divided by the counted headcount, as a whole percent. */
export function checkinScore(named: number, headcount: number | null): number | null {
  if (headcount === null || !Number.isFinite(headcount) || headcount <= 0) return null;
  return Math.round((named / headcount) * 100);
}

type Person = Pick<
  CheckinPerson,
  "name" | "contact" | "checkedIn" | "firstTimer" | "firstTimeAnswer" | "broughtBy"
>;

/**
 * First-timers to follow up: present today and either said Yes at check-in,
 * or did not answer at check-in but said so on their RSVP.
 */
export function mondayFirstTimers<T extends Person>(people: T[]): T[] {
  return people
    .filter((p) => p.checkedIn)
    .filter((p) => p.firstTimeAnswer === true || (p.firstTimeAnswer === null && p.firstTimer))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** People who brought someone, grouped by the name as typed (case-insensitive). */
export function mondayBringers(people: Person[]): Array<{ name: string; brought: string[] }> {
  const groups = new Map<string, { name: string; brought: string[] }>();
  for (const p of people) {
    if (!p.checkedIn || !p.broughtBy) continue;
    const key = p.broughtBy.trim().toLowerCase().replace(/\s+/g, " ");
    if (!key) continue;
    const group = groups.get(key) ?? { name: p.broughtBy.trim(), brought: [] };
    group.brought.push(p.name);
    groups.set(key, group);
  }
  return Array.from(groups.values())
    .map((g) => ({ ...g, brought: g.brought.sort((a, b) => a.localeCompare(b)) }))
    .sort((a, b) => b.brought.length - a.brought.length || a.name.localeCompare(b.name));
}

export function mondayListText(input: {
  runNumber: number;
  dateLabel: string;
  people: Person[];
  headcount: number | null;
}): string {
  const present = input.people.filter((p) => p.checkedIn);
  const firstTimers = mondayFirstTimers(input.people);
  const bringers = mondayBringers(input.people);
  const score = checkinScore(present.length, input.headcount);
  const lines: string[] = [`GRYT Run #${input.runNumber}, ${input.dateLabel}`, "Monday list", ""];

  lines.push(`First-timers (${firstTimers.length}). Follow up within 24 hours:`);
  if (firstTimers.length === 0) lines.push("None recorded.");
  firstTimers.forEach((p, i) => {
    const parts = [p.name, p.contact || "no contact given"];
    if (p.broughtBy) parts.push(`brought by ${p.broughtBy}`);
    if (p.firstTimeAnswer === null) parts.push("first time per RSVP");
    lines.push(`${i + 1}. ${parts.join(" | ")}`);
  });

  lines.push("", `Brought someone (${bringers.length}). Say thanks:`);
  if (bringers.length === 0) lines.push("None recorded.");
  for (const b of bringers) lines.push(`- ${b.name} brought ${b.brought.join(", ")}`);

  lines.push("");
  lines.push(
    score === null
      ? `Named: ${present.length}. Headcount not entered.`
      : `Named: ${present.length} of ${input.headcount} counted (${score}%, target ${SCORE_TARGET}%).`,
  );
  return lines.join("\n");
}
