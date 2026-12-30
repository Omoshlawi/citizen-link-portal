export const DAYS = [
  { key: 'mon', label: 'Monday' },
  { key: 'tue', label: 'Tuesday' },
  { key: 'wed', label: 'Wednesday' },
  { key: 'thu', label: 'Thursday' },
  { key: 'fri', label: 'Friday' },
  { key: 'sat', label: 'Saturday' },
  { key: 'sun', label: 'Sunday' },
] as const;

export type Period = { day: string; open: string; close: string };

/** Reads and writes periods the way the API stores them: `mon 08:00-17:00`. */
export class OpeningHours {
  static parse(periods: string[]): Period[] {
    return periods.map((text) => {
      const [day, times = ''] = text.split(' ');
      const [open = '', close = ''] = times.split('-');
      return { day, open, close };
    });
  }

  static format(periods: Period[]): string[] {
    return periods.map(({ day, open, close }) => `${day} ${open}-${close}`);
  }

  /** What is wrong with them, or nothing. Mirrors the API's own checks. */
  static problem(periods: string[]): string | undefined {
    const parsed = OpeningHours.parse(periods);
    if (parsed.some(({ open, close }) => !open || !close)) {
      return 'Fill in both times, or remove the hours';
    }
    if (parsed.some(({ open, close }) => open >= close)) {
      return 'Closing time must be after opening time';
    }
    const overlaps = parsed.some((a, i) =>
      parsed.some((b, j) => i < j && a.day === b.day && a.open < b.close && b.open < a.close)
    );
    return overlaps ? 'Hours on the same day must not overlap' : undefined;
  }
}
