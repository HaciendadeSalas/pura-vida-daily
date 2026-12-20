import { CR_STAYS_2027 } from "@/data/crStays2027";

// Costa Rica sits at a fixed UTC-6 offset year-round (no DST), so "today"
// in CR can be computed with a plain 6-hour shift instead of a timezone library.
const CR_OFFSET_MS = 6 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export const TRACKER_YEAR = 2027;
const YEAR_START = Date.UTC(TRACKER_YEAR, 0, 1);
const YEAR_END = Date.UTC(TRACKER_YEAR, 11, 31);
export const DAYS_IN_YEAR = (YEAR_END - YEAR_START) / DAY_MS + 1; // 365
// "More than half the year" → strictly more than 182.5 days.
export const GOAL_DAYS = Math.floor(DAYS_IN_YEAR / 2) + 1; // 183

function crTodayMs(now: Date) {
  const crWall = new Date(now.getTime() - CR_OFFSET_MS);
  return Date.UTC(crWall.getUTCFullYear(), crWall.getUTCMonth(), crWall.getUTCDate());
}

function parseDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export interface YearTracker {
  /** Days in CR logged so far in 2027 (an open stay counts through today). */
  daysInCR: number;
  /** Days still needed to beat the goal. */
  daysNeeded: number;
  /** Days of 2027 not yet over, counting today. */
  daysLeftInYear: number;
  /** Days until Jan 1, 2027 (0 once the year has started). */
  daysUntilStart: number;
  goalMet: boolean;
  /** True while "today" falls inside a logged stay. */
  inCRNow: boolean;
}

export function getYearTracker(now: Date): YearTracker {
  const today = crTodayMs(now);
  const counted = new Set<number>();
  let inCRNow = false;

  for (const stay of CR_STAYS_2027) {
    const start = Math.max(parseDay(stay.from), YEAR_START);
    // An open-ended stay (no `to`) runs through today.
    const rawEnd = stay.to ? parseDay(stay.to) : today;
    const end = Math.min(rawEnd, today, YEAR_END);
    for (let d = start; d <= end; d += DAY_MS) counted.add(d);
    if (today >= parseDay(stay.from) && today <= rawEnd) inCRNow = true;
  }

  const daysInCR = counted.size;
  const daysLeftInYear =
    today > YEAR_END ? 0 : (YEAR_END - Math.max(today, YEAR_START)) / DAY_MS + 1;

  return {
    daysInCR,
    daysNeeded: Math.max(0, GOAL_DAYS - daysInCR),
    daysLeftInYear,
    daysUntilStart: Math.max(0, (YEAR_START - today) / DAY_MS),
    goalMet: daysInCR >= GOAL_DAYS,
    inCRNow,
  };
}
