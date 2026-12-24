const DAY_MS = 86_400_000;
export const PREP_DAYS = 28;
export const WATCH_DAYS = 24;

export type SearchPlan = {
  moveDate: string;
  prepDate: string;
  watchDate: string;
  today: string;
};

/** YYYY-MM-DD calendar days, independent of browser time zone and DST. */
export function parseDateOnly(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Choose a valid move-in date.');
  const date = new Date(value + 'T00:00:00Z');
  // Reserve an extra day for an all-day calendar event's exclusive end.
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value ||
      date.getUTCFullYear() < 1900 || date.getUTCFullYear() > 9998) {
    throw new Error('Choose a valid move-in date.');
  }
  return date;
}

export function datePlusDays(value: string, days: number): string {
  return new Date(parseDateOnly(value).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

export function newYorkToday(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function formatDateOnly(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
  }).format(parseDateOnly(value));
}

export function createSearchPlan(moveDate: string, today: string): SearchPlan {
  parseDateOnly(moveDate);
  parseDateOnly(today);
  if (moveDate < today) throw new Error('Choose today or a future move-in date.');
  return {
    moveDate, today,
    prepDate: [datePlusDays(moveDate, -PREP_DAYS), today].sort()[1],
    watchDate: [datePlusDays(moveDate, -WATCH_DAYS), today].sort()[1],
  };
}

function icsEscape(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
}

function icsFold(line: string): string {
  // Calendar lines are ASCII here. Fold at 75 octets (continuations start with a space).
  const parts = [line.slice(0, 75)];
  for (let i = 75; i < line.length; i += 74) parts.push(' ' + line.slice(i, i + 74));
  return parts.join('\r\n');
}

export function buildSearchCalendar(plan: SearchPlan, uid: string, now = new Date()): string {
  if (!/^[a-zA-Z0-9-]{1,80}$/.test(uid)) throw new Error('Invalid calendar ID');
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const calendarDate = (date: string) => parseDateOnly(date).toISOString().slice(0, 10).replace(/-/g, '');
  const prepDescription = 'Set your budget, choose neighborhoods and gather application documents. Checklist: https://www.firstmovernyc.com/blog/nyc-apartment-tour-checklist';
  const watchDescription = 'Start actively watching listings and arranging tours. Compare your search: https://www.firstmovernyc.com/tools/notification-forecast';
  const events = plan.prepDate === plan.watchDate ? [
    { key: 'start', date: plan.prepDate, title: 'Prepare and start your NYC apartment search', description: prepDescription + ' ' + watchDescription },
  ] : [
    { key: 'prep', date: plan.prepDate, title: 'Prepare for your NYC apartment search', description: prepDescription },
    { key: 'watch', date: plan.watchDate, title: 'Start actively watching NYC apartment listings', description: watchDescription },
  ];

  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FirstMover//NYC Apartment Search Planner//EN',
    'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    ...events.flatMap(({ key, date, title, description }) => [
      'BEGIN:VEVENT', `UID:${uid}-${key}@firstmovernyc.com`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${calendarDate(date)}`,
      `DTEND;VALUE=DATE:${calendarDate(datePlusDays(date, 1))}`,
      `SUMMARY:${icsEscape(title)}`, `DESCRIPTION:${icsEscape(description)}`, 'END:VEVENT',
    ]),
    'END:VCALENDAR',
  ].map(icsFold).join('\r\n') + '\r\n';
}
