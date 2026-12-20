// Days spent in Costa Rica during 2027 — the source for the home page's
// "Days in Costa Rica · 2027" tracker (goal: more than half the year).
//
// Add one entry per stay. Dates are inclusive, YYYY-MM-DD, Costa Rica time.
// Leave `to` off while you're there; the stay then counts through today.
//
//   { from: "2027-02-10", to: "2027-03-04" },
//   { from: "2027-06-01" },   // currently in CR
export interface CRStay {
  from: string;
  to?: string;
}

export const CR_STAYS_2027: CRStay[] = [];
