import { prepareTournaments, type Tournament } from './tournaments';

export const BASE_TOWN = 'Mosbach';

const catalog: (Tournament & { distanceKm: number })[] = [
  {
    id: 'heilbronn-open',
    name: 'Heilbronn Open',
    type: 'ITF M15',
    surface: 'Clay',
    location: 'Heilbronn',
    country: 'Germany',
    startDate: '2027-06-16',
    endDate: '2027-06-20',
    registrationDeadline: '2027-06-03',
    status: 'Planned',
    distanceKm: 45,
  },
  {
    id: 'neckar-cup',
    name: 'Neckar Cup',
    type: 'ITF M25',
    surface: 'Clay',
    location: 'Heidelberg',
    country: 'Germany',
    startDate: '2027-06-30',
    endDate: '2027-07-04',
    registrationDeadline: '2027-06-17',
    status: 'Planned',
    distanceKm: 55,
  },
  {
    id: 'kurpfalz-challenger',
    name: 'Kurpfalz Challenger',
    type: 'Challenger 75',
    surface: 'Clay',
    location: 'Mannheim',
    country: 'Germany',
    startDate: '2027-07-12',
    endDate: '2027-07-18',
    registrationDeadline: '2027-06-21',
    status: 'Planned',
    distanceKm: 70,
  },
  {
    id: 'enz-valley-open',
    name: 'Enz Valley Open',
    type: 'ITF M15',
    surface: 'Hard',
    location: 'Pforzheim',
    country: 'Germany',
    startDate: '2027-07-21',
    endDate: '2027-07-25',
    registrationDeadline: '2027-07-08',
    status: 'Planned',
    distanceKm: 100,
  },
  {
    id: 'karlsruhe-open',
    name: 'Karlsruhe Open',
    type: 'ITF M25',
    surface: 'Hard',
    location: 'Karlsruhe',
    country: 'Germany',
    startDate: '2027-07-14',
    endDate: '2027-07-18',
    registrationDeadline: '2027-07-01',
    status: 'Planned',
    distanceKm: 105,
  },
  {
    id: 'hohenlohe-open',
    name: 'Hohenlohe Open',
    type: 'ITF M15',
    surface: 'Clay',
    location: 'Schwäbisch Hall',
    country: 'Germany',
    startDate: '2027-08-04',
    endDate: '2027-08-08',
    registrationDeadline: '2027-07-22',
    status: 'Planned',
    distanceKm: 75,
  },
  {
    id: 'hamburg-summer-challenger',
    name: 'Hamburg Summer Challenger',
    type: 'Challenger 100',
    surface: 'Clay',
    location: 'Hamburg',
    country: 'Germany',
    startDate: '2027-08-16',
    endDate: '2027-08-22',
    registrationDeadline: '2027-07-26',
    status: 'Planned',
    distanceKm: 580,
  },
];

const tournaments = prepareTournaments(catalog);
export type ChatTournament = (typeof tournaments)[number];

const byId = new Map(tournaments.map((event) => [event.id, event]));

export function resolveTournaments(ids: readonly string[]) {
  return ids.flatMap((id) => byId.get(id) ?? []);
}
