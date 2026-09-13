const MONTHS_FR = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

/** Parse une date ISO "YYYY-MM-DD" en UTC pour éviter les soucis de fuseau. */
export function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function toISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

export function diffDays(a: Date, b: Date): number {
  return Math.round((a.getTime() - b.getTime()) / 86_400_000);
}

/** Numéro ISO de la semaine (1-53). */
export function isoWeekNumber(date: Date): number {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

/** Lundi (UTC minuit) de la semaine calendaire contenant `date`. */
export function mondayOfWeek(date: Date): Date {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  const day = d.getUTCDay() || 7; // lundi=1 ... dimanche=7
  if (day > 1) d.setUTCDate(d.getUTCDate() - (day - 1));
  return d;
}

export function monthLabel(date: Date): string {
  return MONTHS_FR[date.getUTCMonth()];
}

export function formatShort(date: Date): string {
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const yy = String(date.getUTCFullYear()).slice(2);
  return `${dd}/${mm}/${yy}`;
}

export interface WeekRow {
  index: number;
  monday: Date;
  isoWeek: number;
  month: string;
  /** true si c'est la 1re semaine affichée de ce mois (pour fusionner la colonne "mois"). */
  isFirstOfMonth: boolean;
}

/** Génère la liste des semaines (lundis) entre start et end (inclus), pas de 7 jours. */
export function generateWeeks(startISO: string, endISO: string): WeekRow[] {
  const start = parseISO(startISO);
  const end = parseISO(endISO);
  const weeks: WeekRow[] = [];
  let cursor = start;
  let index = 0;
  let lastMonth = "";
  while (cursor.getTime() <= end.getTime()) {
    const month = monthLabel(cursor);
    const isFirstOfMonth = month !== lastMonth;
    lastMonth = month;
    weeks.push({
      index,
      monday: cursor,
      isoWeek: isoWeekNumber(cursor),
      month,
      isFirstOfMonth,
    });
    cursor = addDays(cursor, 7);
    index += 1;
  }
  return weeks;
}

/** Index (0-based) de la semaine contenant la date donnée, relatif à timelineStart. */
export function weekIndexOf(iso: string, timelineStartISO: string): number {
  const days = diffDays(parseISO(iso), parseISO(timelineStartISO));
  return Math.floor(days / 7);
}
