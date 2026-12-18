import dayjs from 'dayjs';
import type { Tournament } from './tournaments';

// Set in front-end/.env to the Hono server's base URL. Requests append /api below.
// Use http://127.0.0.1:3000 on this computer or http://<computer-LAN-IP>:3000 in Expo Go.
const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');

// If the URL is unset, Home and Calendar use the built-in demo data.
export const hasScheduleApi = Boolean(apiUrl);
// Set EXPO_PUBLIC_API_AUTH_MODE=mock for a local browser test with the backend in mock mode.
// Leave it unset in Expo Go on a physical phone so the app sends the Clerk session token.
export const isMockSchedule =
  __DEV__ &&
  process.env.EXPO_PUBLIC_API_AUTH_MODE === 'mock' &&
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(apiUrl ?? '');

type CatalogTournament = {
  id: string;
  name: string;
  level: string | null;
  surface: string | null;
  city: string | null;
  countryCode: string | null;
  startDate: string;
  endDate: string;
  registrationDeadline: string | null;
};

type ScheduleEntry = {
  id: string;
  status: Tournament['status'];
  tournament: CatalogTournament;
};

type Summary = {
  nextTournament: ScheduleEntry | null;
  seasonYear: number;
  tournamentCount: number;
  mostCommonSurface: string | null;
  mostCommonContinent: string | null;
};

export type ScheduleSummary = Omit<Summary, 'nextTournament'> & {
  nextTournament: Tournament | null;
};

type GetToken = () => Promise<string | null>;

const regionNames =
  typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'region' })
    : undefined;

function toTournament(tournament: CatalogTournament): Tournament {
  const countryCode = tournament.countryCode?.trim().toUpperCase();
  return {
    id: tournament.id,
    name: tournament.name,
    type: tournament.level || 'Level unknown',
    surface: tournament.surface || 'Surface unknown',
    location: tournament.city || 'City unknown',
    countryCode,
    country:
      countryCode && /^[A-Z]{2}$/.test(countryCode)
        ? (regionNames?.of(countryCode) ?? countryCode)
        : 'Country unknown',
    startDate: tournament.startDate,
    endDate: tournament.endDate,
    registrationDeadline: tournament.registrationDeadline ?? undefined,
    status: 'Planned',
  };
}

function fromEntry(entry: ScheduleEntry): Tournament {
  return { ...toTournament(entry.tournament), scheduleEntryId: entry.id, status: entry.status };
}

export class ScheduleApiError extends Error {
  constructor(readonly status: number) {
    super(
      status === 401
        ? 'Sign in again to access your schedule.'
        : `Schedule request failed (${status}).`,
    );
  }
}

async function request<T>(path: string, getToken: GetToken, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!isMockSchedule) {
    const token = await getToken();
    if (!token) throw new ScheduleApiError(401);
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body) headers.set('Content-Type', 'application/json');
  const response = await fetch(`${apiUrl}/api${path}`, { ...options, headers });
  if (!response.ok) throw new ScheduleApiError(response.status);
  if (response.status === 204) return undefined as T;

  const result: { data: T } = await response.json();
  return result.data;
}

export async function loadSchedule(getToken: GetToken, signal?: AbortSignal) {
  const today = dayjs().format('YYYY-MM-DD');
  const [entries, summary] = await Promise.all([
    request<ScheduleEntry[]>('/schedule', getToken, { signal }),
    request<Summary>(`/schedule/summary?today=${today}`, getToken, { signal }),
  ]);
  return {
    events: entries.map(fromEntry),
    summary: {
      ...summary,
      nextTournament: summary.nextTournament ? fromEntry(summary.nextTournament) : null,
    },
  };
}

export async function loadCatalog(getToken: GetToken, signal: AbortSignal) {
  const events = await request<CatalogTournament[]>('/tournaments?limit=200', getToken, { signal });
  return events.map(toTournament);
}

export function saveTournament(getToken: GetToken, tournamentId: string) {
  return request('/schedule', getToken, {
    method: 'POST',
    body: JSON.stringify({ tournamentId }),
  }).catch((error: unknown) => {
    if (error instanceof ScheduleApiError && error.status === 409) return;
    throw error;
  });
}

export function changeStatus(getToken: GetToken, entryId: string, status: Tournament['status']) {
  return request(`/schedule/${entryId}`, getToken, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function removeTournament(getToken: GetToken, entryId: string) {
  return request<void>(`/schedule/${entryId}`, getToken, { method: 'DELETE' });
}
