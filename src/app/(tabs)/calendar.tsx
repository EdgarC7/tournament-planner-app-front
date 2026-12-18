import { useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView as RNSafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { styled } from 'nativewind';
import { useLocalSearchParams } from 'expo-router';
import { clsx } from 'clsx';
import dayjs from 'dayjs';
import CalendarEventCard from '../../../components/CalendarEventCard';
import CalendarTournamentSheet from '../../../components/CalendarTournamentSheet';
import CalendarYear from '../../../components/CalendarYear';
import TournamentCatalogSheet from '../../../components/TournamentCatalogSheet';
import { useCalendarSchedule } from '../../../components/CalendarScheduleProvider';
import { icons } from '../../../constants/icons';
import { components, spacing } from '../../../constants/theme';
import { getCalendarDays, getYearTournaments, type CalendarDay } from '../../../lib/calendar';
import { getConflicts, type CalendarTournament } from '../../../lib/tournaments';

const SafeAreaView = styled(RNSafeAreaView);
const views = ['Year', 'List'] as const;
const tabBar = components.tabBar;

export default function Calendar() {
  const { year, tournament } = useLocalSearchParams<{ year?: string; tournament?: string }>();
  const requestedYear = year && /^\d{4}$/.test(year) ? Number(year) : undefined;
  return <CalendarScreen key={`${year ?? ''}/${tournament ?? ''}`} requestedYear={requestedYear} />;
}

function CalendarScreen({ requestedYear }: { requestedYear: number | undefined }) {
  const {
    tournaments,
    isConnected,
    isLoading,
    isSaving,
    error,
    refresh,
    updateStatus,
    removeEvent,
  } = useCalendarSchedule();
  const [catalogVisible, setCatalogVisible] = useState(false);
  const [view, setView] = useState<(typeof views)[number]>(
    requestedYear === undefined ? 'Year' : 'List',
  );
  const [year, setYear] = useState(() => requestedYear ?? dayjs().year());
  const [selection, setSelection] = useState<{
    eventId: string;
    optionIds: string[];
  }>();
  const selectedEvent = tournaments.find(({ id }) => id === selection?.eventId);
  const selectedEntryId = selectedEvent?.scheduleEntryId;
  const selectedOptions = tournaments.filter(({ id }) => selection?.optionIds.includes(id));
  const insets = useSafeAreaInsets();
  const today = dayjs().startOf('day');
  const nextTournament = tournaments.find(
    (event) => event.status !== 'Played' && !event.start.isBefore(today),
  );

  const { yearStart, events, days, months, countryCount } = useMemo(() => {
    const yearStart = dayjs().year(year).startOf('year');
    const events = getYearTournaments(tournaments, yearStart);
    const months = new Map<number, CalendarTournament[]>();
    for (const event of events) {
      const month = event.start.isBefore(yearStart) ? 0 : event.start.month();
      const group = months.get(month) ?? [];
      group.push(event);
      months.set(month, group);
    }
    return {
      yearStart,
      events,
      months,
      days: getCalendarDays(tournaments, yearStart),
      countryCount: new Set(
        events.flatMap((event) => {
          const country = isConnected ? event.countryCode : event.country;
          return country ? [country] : [];
        }),
      ).size,
    };
  }, [isConnected, tournaments, year]);

  const tournamentYears = new Set(
    tournaments.flatMap((event) => [event.start.year(), event.end.year()]),
  );
  const nearestYear = [...tournamentYears].sort(
    (first, second) => Math.abs(first - year) - Math.abs(second - year),
  )[0];

  function openDay(day: CalendarDay, selectedEvent?: CalendarTournament) {
    const dayEvents = [...day.tournaments.map(({ event }) => event), ...day.deadlines];
    const options = [...new Map(dayEvents.map((event) => [event.id, event])).values()];
    const event = selectedEvent ?? options[0];
    if (event) setSelection({ eventId: event.id, optionIds: options.map(({ id }) => id) });
  }

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <View className="mx-auto w-full max-w-[720px] gap-3 px-5 pb-3 pt-4">
        <View className="flex-row flex-wrap items-center justify-between gap-2">
          <Text accessibilityRole="header" className="text-4xl font-sans-extrabold text-primary">
            Calendar
          </Text>
          {isConnected && (
            <Pressable
              accessibilityRole="button"
              className="min-h-11 justify-center rounded-xl border border-border px-3"
              onPress={() => setCatalogVisible(true)}
            >
              <Text className="font-sans-bold text-primary">Browse tournaments</Text>
            </Pressable>
          )}
        </View>
        {error && (
          <Pressable accessibilityRole="button" onPress={() => void refresh()}>
            <Text accessibilityLiveRegion="polite" className="text-destructive">
              {error} Retry
            </Text>
          </Pressable>
        )}
        {isLoading && (
          <Text accessibilityLiveRegion="polite" className="text-muted-foreground">
            Loading your schedule…
          </Text>
        )}
        <View className="flex-row rounded-2xl border border-border bg-black/5 p-1">
          {views.map((option) => (
            <Pressable
              key={option}
              accessibilityRole="button"
              accessibilityState={{ selected: view === option }}
              className={clsx(
                'min-h-11 flex-1 items-center justify-center rounded-xl active:opacity-70',
                view === option && 'bg-background shadow-sm',
              )}
              onPress={() => setView(option)}
            >
              <Text
                className={clsx(
                  'text-sm font-sans-bold',
                  view === option ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {option}
              </Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-row items-center justify-between gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous year"
            className="size-11 items-center justify-center rounded-full border border-border active:opacity-70"
            onPress={() => setYear((year) => year - 1)}
          >
            <Image
              source={icons.chevronLeft}
              style={{ width: 16, height: 16 }}
              resizeMode="contain"
            />
          </Pressable>
          <View className="flex-1 items-center" accessibilityLiveRegion="polite">
            <Text accessibilityRole="header" className="text-2xl font-sans-bold text-primary">
              {year}
            </Text>
            <Text className="text-center text-xs font-sans-medium text-muted-foreground">
              {events.length} {events.length === 1 ? 'tournament' : 'tournaments'}, {countryCount}{' '}
              {countryCount === 1 ? 'country' : 'countries'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next year"
            className="size-11 items-center justify-center rounded-full border border-border active:opacity-70"
            onPress={() => setYear((year) => year + 1)}
          >
            <Image
              source={icons.chevronRight}
              style={{ width: 16, height: 16 }}
              resizeMode="contain"
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        key={`${year}-${view}`}
        contentContainerStyle={{
          paddingBottom:
            tabBar.height + Math.max(insets.bottom, tabBar.horizontalInset) + spacing[4],
        }}
      >
        <View className="mx-auto w-full max-w-[720px] gap-4 px-5 pt-1">
          {events.length === 0 && !isLoading && !error && (
            <View className="gap-2 rounded-2xl border border-border p-4">
              <Text className="text-base font-sans-bold text-primary">
                No tournaments planned for {year}
              </Text>
              {nearestYear !== undefined ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setYear(nearestYear);
                    setView('List');
                  }}
                  className="min-h-11 justify-center self-start rounded-xl border border-border px-3 active:opacity-70"
                >
                  <Text className="text-sm font-sans-bold text-primary">
                    View {nearestYear} tournaments
                  </Text>
                </Pressable>
              ) : (
                <Text className="text-sm font-sans-medium text-muted-foreground">
                  {isConnected
                    ? 'Browse tournaments to add an event.'
                    : 'Check back when tournaments are added to your schedule.'}
                </Text>
              )}
            </View>
          )}
          {view === 'Year' ? (
            <CalendarYear yearStart={yearStart} today={today} days={days} onSelectDay={openDay} />
          ) : (
            [...months].map(([month, monthEvents]) => (
              <View key={month} className="gap-2">
                <Text accessibilityRole="header" className="text-lg font-sans-bold text-primary">
                  {yearStart.month(month).format('MMMM')}
                </Text>
                {monthEvents.map((event) => (
                  <CalendarEventCard
                    key={event.id}
                    event={event}
                    isNext={event.id === nextTournament?.id}
                    onPress={() => setSelection({ eventId: event.id, optionIds: [event.id] })}
                  />
                ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <CalendarTournamentSheet
        event={selectedEvent}
        options={selectedOptions}
        conflicts={selectedEvent ? getConflicts(selectedEvent, tournaments) : []}
        onSelect={(event) =>
          setSelection((current) => current && { ...current, eventId: event.id })
        }
        onClose={() => setSelection(undefined)}
        actions={
          selectedEntryId &&
          selectedEvent && (
            <View className="gap-2 border-t border-border pt-3">
              {error && (
                <Text accessibilityRole="alert" className="text-destructive">
                  {error}
                </Text>
              )}
              <Text className="font-sans-bold text-primary">Participation status</Text>
              <View className="flex-row flex-wrap gap-2">
                {(['Planned', 'Registered', 'Played'] as const).map((status) => (
                  <Pressable
                    key={status}
                    accessibilityRole="button"
                    accessibilityState={{
                      selected: selectedEvent.status === status,
                      disabled: isSaving,
                    }}
                    disabled={isSaving || selectedEvent.status === status}
                    className="min-h-11 justify-center rounded-xl border border-border px-3"
                    onPress={() => void updateStatus(selectedEntryId, status)}
                  >
                    <Text className="font-sans-bold text-primary">{status}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable
                accessibilityRole="button"
                disabled={isSaving}
                className="min-h-11 justify-center self-start px-2"
                onPress={async () => {
                  if (await removeEvent(selectedEntryId)) setSelection(undefined);
                }}
              >
                <Text className="font-sans-bold text-destructive">Remove from schedule</Text>
              </Pressable>
            </View>
          )
        }
      />
      {catalogVisible && <TournamentCatalogSheet onClose={() => setCatalogVisible(false)} />}
    </SafeAreaView>
  );
}
