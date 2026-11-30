import dayjs, { type Dayjs } from 'dayjs';
import { formatDateRange } from './utils';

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

export function dateKey(date: Dayjs) {
  return date.format('YYYY-MM-DD');
}

export function prepareTournaments(events: CalendarEventCardProps[]) {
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

export function getConflicts(event: CalendarTournament, tournaments: CalendarTournament[]) {
  return tournaments.filter(
    (other) =>
      other.id !== event.id && rangesOverlap(event.start, event.end, other.start, other.end),
  );
}

export function getYearTournaments(tournaments: CalendarTournament[], yearStart: Dayjs) {
  const yearEnd = yearStart.add(1, 'year').subtract(1, 'day');
  return tournaments.filter((event) => rangesOverlap(event.start, event.end, yearStart, yearEnd));
}

export interface CalendarDay {
  tournaments: { event: CalendarTournament; lane: number }[];
  deadlines: CalendarTournament[];
}

export function getCalendarDays(tournaments: CalendarTournament[], yearStart: Dayjs) {
  const yearEnd = yearStart.add(1, 'year').subtract(1, 'day');
  const days = new Map<string, CalendarDay>();
  const laneEnds: Dayjs[] = [];

  function getDay(date: Dayjs) {
    const key = dateKey(date);
    const day = days.get(key) ?? { tournaments: [], deadlines: [] };
    days.set(key, day);
    return day;
  }

  for (const event of tournaments) {
    if (event.deadline?.isSame(yearStart, 'year')) {
      getDay(event.deadline).deadlines.push(event);
    }
    if (!rangesOverlap(event.start, event.end, yearStart, yearEnd)) continue;

    const freeLane = laneEnds.findIndex((end) => end.isBefore(event.start));
    const lane = freeLane === -1 ? laneEnds.length : freeLane;
    laneEnds[lane] = event.end;

    const firstDay = event.start.isBefore(yearStart) ? yearStart : event.start;
    const lastDay = event.end.isAfter(yearEnd) ? yearEnd : event.end;
    for (let day = firstDay; !day.isAfter(lastDay); day = day.add(1, 'day')) {
      getDay(day).tournaments.push({ event, lane });
    }
  }

  return days;
}
