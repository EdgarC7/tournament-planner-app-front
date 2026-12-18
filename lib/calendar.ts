import type { Dayjs } from 'dayjs';
import { rangesOverlap, type CalendarTournament } from './tournaments';

export function dateKey(date: Dayjs) {
  return date.format('YYYY-MM-DD');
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
