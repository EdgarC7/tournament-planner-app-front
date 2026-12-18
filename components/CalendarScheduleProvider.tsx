import { useAuth } from '@clerk/expo';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CALENDAR_TOURNAMENTS } from '../constants/data';
import {
  changeStatus,
  hasScheduleApi,
  isMockSchedule,
  loadCatalog,
  loadSchedule,
  removeTournament,
  saveTournament,
  type ScheduleSummary,
} from '../lib/scheduleApi';
import { prepareTournaments, type Tournament } from '../lib/tournaments';

const CalendarScheduleContext = createContext<{
  tournaments: ReturnType<typeof prepareTournaments>;
  summary: ScheduleSummary | undefined;
  isLoading: boolean;
  isSaving: boolean;
  error: string | undefined;
  isConnected: boolean;
  refresh: () => Promise<void>;
  browseCatalog: (signal: AbortSignal) => Promise<Tournament[]>;
  saveEvent: (tournamentId: string) => Promise<boolean>;
  updateStatus: (entryId: string, status: Tournament['status']) => Promise<boolean>;
  removeEvent: (entryId: string) => Promise<boolean>;
  addDemoTournaments: (events: readonly Tournament[]) => void;
} | null>(null);

const noToken = async () => null;

export function CalendarScheduleProvider({ children }: { children: ReactNode }) {
  if (isMockSchedule) return <ScheduleProvider getToken={noToken}>{children}</ScheduleProvider>;
  return <ClerkScheduleProvider>{children}</ClerkScheduleProvider>;
}

function ClerkScheduleProvider({ children }: { children: ReactNode }) {
  const { getToken, userId } = useAuth();
  return (
    <ScheduleProvider key={userId} getToken={getToken}>
      {children}
    </ScheduleProvider>
  );
}

function ScheduleProvider({
  children,
  getToken,
}: {
  children: ReactNode;
  getToken: () => Promise<string | null>;
}) {
  const [events, setEvents] = useState<Tournament[]>(hasScheduleApi ? [] : CALENDAR_TOURNAMENTS);
  const [summary, setSummary] = useState<ScheduleSummary>();
  const [isLoading, setLoading] = useState(hasScheduleApi);
  const [isSaving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const pendingLoad = useRef<AbortController | null>(null);
  const saving = useRef(false);
  const mounted = useRef(false);
  const tournaments = useMemo(() => prepareTournaments(events), [events]);

  const loadSnapshot = useCallback(() => {
    if (!hasScheduleApi) return;
    pendingLoad.current?.abort();
    const controller = new AbortController();
    pendingLoad.current = controller;
    return loadSchedule(getToken, controller.signal)
      .then(
        (snapshot) => {
          if (controller.signal.aborted) return;
          setEvents(snapshot.events);
          setSummary(snapshot.summary);
        },
        (failure: unknown) => {
          if (controller.signal.aborted) return;
          setError(failure instanceof Error ? failure.message : 'Could not load your schedule.');
        },
      )
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
  }, [getToken]);

  async function refresh() {
    if (!hasScheduleApi) return;
    setLoading(true);
    setError(undefined);
    await loadSnapshot();
  }

  useEffect(() => {
    mounted.current = true;
    void loadSnapshot();
    return () => {
      mounted.current = false;
      pendingLoad.current?.abort();
    };
  }, [loadSnapshot]);

  async function saveChange(change: () => Promise<unknown>) {
    if (saving.current) return false;
    saving.current = true;
    setSaving(true);
    setError(undefined);
    try {
      await change();
      if (mounted.current) await refresh();
      return true;
    } catch (failure) {
      if (mounted.current) {
        setError(failure instanceof Error ? failure.message : 'Could not update your schedule.');
      }
      return false;
    } finally {
      saving.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  const browseCatalog = useCallback(
    (signal: AbortSignal) => loadCatalog(getToken, signal),
    [getToken],
  );

  function addDemoTournaments(additions: readonly Tournament[]) {
    if (hasScheduleApi) return;
    setEvents((current) => {
      const byId = new Map(current.map((event) => [event.id, event]));
      for (const event of additions) {
        if (!byId.has(event.id)) byId.set(event.id, event);
      }
      return byId.size === current.length ? current : [...byId.values()];
    });
  }

  return (
    <CalendarScheduleContext.Provider
      value={{
        tournaments,
        summary,
        isLoading,
        isSaving,
        error,
        isConnected: hasScheduleApi,
        refresh,
        browseCatalog,
        saveEvent: (id) => saveChange(() => saveTournament(getToken, id)),
        updateStatus: (id, status) => saveChange(() => changeStatus(getToken, id, status)),
        removeEvent: (id) => saveChange(() => removeTournament(getToken, id)),
        addDemoTournaments,
      }}
    >
      {children}
    </CalendarScheduleContext.Provider>
  );
}

export function useCalendarSchedule() {
  const schedule = useContext(CalendarScheduleContext);
  if (!schedule) throw new Error('CalendarScheduleProvider is missing');
  return schedule;
}
