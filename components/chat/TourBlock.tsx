import { Pressable, Text, View } from 'react-native';
import { clsx } from 'clsx';
import { useCalendarSchedule } from '../CalendarScheduleProvider';
import type { ChatTournament } from '../../lib/mockTournamentCatalog';
import TournamentCard, { type TournamentActions } from './TournamentCard';

export default function TourBlock({
  events,
  actions,
}: {
  events: ChatTournament[];
  actions: TournamentActions;
}) {
  const { tournaments } = useCalendarSchedule();
  const ordered = [...events].sort(
    (first, second) => first.start.valueOf() - second.start.valueOf(),
  );
  const first = ordered[0];
  if (!first) return null;

  const lastEnd = ordered.reduce(
    (latest, event) => (event.end.isAfter(latest) ? event.end : latest),
    first.end,
  );
  const weeks = Math.ceil((lastEnd.diff(first.start, 'day') + 1) / 7);
  const isAdded = ordered.every((event) => tournaments.some((saved) => saved.id === event.id));

  return (
    <View className="gap-3">
      <Text accessibilityRole="header" className="text-base font-sans-bold text-primary">
        Suggested tour: {ordered.length} {ordered.length === 1 ? 'tournament' : 'tournaments'},{' '}
        {weeks} {weeks === 1 ? 'week' : 'weeks'}
      </Text>
      <View className="relative pl-5">
        <View className="absolute top-5 bottom-5 left-1 w-px bg-black/20" />
        {ordered.map((event, index) => {
          const next = ordered[index + 1];
          const freeDays = next ? next.start.diff(event.end, 'day') - 1 : 0;
          return (
            <View key={event.id}>
              <View className="absolute top-4 -left-5 size-2.5 rounded-full border border-black/35 bg-background" />
              <TournamentCard event={event} actions={actions} />
              {next && (
                <Text className="py-2 text-xs font-sans-semibold text-muted-foreground">
                  {freeDays < 0
                    ? 'Overlapping dates'
                    : freeDays === 0
                      ? 'No free days'
                      : `${freeDays} free ${freeDays === 1 ? 'day' : 'days'}`}
                </Text>
              )}
            </View>
          );
        })}
      </View>
      {actions.onAdd && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isAdded }}
          disabled={isAdded}
          onPress={() => actions.onAdd?.(ordered, true)}
          className={clsx(
            'min-h-11 items-center justify-center rounded-xl border border-border px-4 active:opacity-70',
            isAdded ? 'bg-black/5' : 'bg-primary',
          )}
        >
          <Text
            className={clsx(
              'text-sm font-sans-bold',
              isAdded ? 'text-muted-foreground' : 'text-background',
            )}
          >
            {isAdded ? 'Tour added' : 'Add full tour'}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
