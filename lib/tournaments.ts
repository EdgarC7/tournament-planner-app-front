import dayjs, { type Dayjs } from 'dayjs';
import { formatDateRange } from './utils';

export interface Tournament {
  id: string;
  name: string;
  scheduleEntryId?: string;
  type: string;
  surface: string;
  country: string;
  countryCode?: string;
  location: string;
  startDate: string | Date;
  endDate: string | Date;
  status: 'Planned' | 'Registered' | 'Played';
  registrationDeadline?: string | Date;
}

export const calendarSurfaces = {
  Clay: { fill: '#f3d1bd', text: '#673a27' },
  Hard: { fill: '#cde4f6', text: '#17496b' },
  Grass: { fill: '#d0e7cb', text: '#28532b' },
};

export function getSurfaceColors(surface: string) {
  return (
    Object.entries(calendarSurfaces).find(
      ([name]) => name.toLowerCase() === surface.trim().toLowerCase(),
    )?.[1] ?? { fill: '#e7e9ec', text: '#384152' }
  );
}

export function formatTournamentDates(start: Dayjs, end: Dayjs) {
  if (!start.isSame(end, 'year')) {
    return `${start.format('MMM D, YYYY')} – ${end.format('MMM D, YYYY')}`;
  }
  return start.isSame(end, 'day')
    ? start.format('MMM D')
    : formatDateRange(start.toDate(), end.toDate());
}

export function prepareTournaments<T extends Tournament>(events: readonly T[]) {
  return events
    .map((event) => ({
      ...event,
      start: dayjs(event.startDate).startOf('day'),
      end: dayjs(event.endDate).startOf('day'),
      deadline:
        event.registrationDeadline == null
          ? undefined
          : dayjs(event.registrationDeadline).startOf('day'),
    }))
    .sort((first, second) => first.start.valueOf() - second.start.valueOf());
}

export type CalendarTournament = ReturnType<typeof prepareTournaments>[number];

export function rangesOverlap(
  firstStart: Dayjs,
  firstEnd: Dayjs,
  secondStart: Dayjs,
  secondEnd: Dayjs,
) {
  return !firstEnd.isBefore(secondStart) && !secondEnd.isBefore(firstStart);
}

export function getConflicts(
  event: CalendarTournament,
  tournaments: readonly CalendarTournament[],
) {
  return tournaments.filter(
    (other) =>
      other.id !== event.id && rangesOverlap(event.start, event.end, other.start, other.end),
  );
}
