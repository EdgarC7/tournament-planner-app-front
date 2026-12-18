import { Image, Pressable, Text, View } from 'react-native';
import { clsx } from 'clsx';
import { icons } from '../../constants/icons';
import { BASE_TOWN, type ChatTournament } from '../../lib/mockTournamentCatalog';
import { formatTournamentDates, getConflicts, getSurfaceColors } from '../../lib/tournaments';
import { useCalendarSchedule } from '../CalendarScheduleProvider';

export type TournamentActions = {
  onOpen: (event: ChatTournament) => void;
  onAdd?: (events: ChatTournament[], isTour?: boolean) => void;
};

export default function TournamentCard({
  event,
  actions,
}: {
  event: ChatTournament;
  actions: TournamentActions;
}) {
  const { tournaments } = useCalendarSchedule();
  const isAdded = tournaments.some((saved) => saved.id === event.id);
  const conflicts = getConflicts(event, tournaments);
  const surface = getSurfaceColors(event.surface);

  return (
    <View className="overflow-hidden rounded-2xl border border-border bg-background pl-1">
      <View className="absolute inset-y-0 left-0 w-1" style={{ backgroundColor: surface.fill }} />
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Opens tournament details"
        onPress={() => actions.onOpen(event)}
        className="flex-row items-center gap-3 px-3 pt-3 pb-2 active:opacity-70"
      >
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-base font-sans-bold text-primary">{event.name}</Text>
          <Text className="text-sm font-sans-semibold text-primary">
            {formatTournamentDates(event.start, event.end)}
          </Text>
          <Text className="text-sm font-sans-medium text-muted-foreground">
            {event.location}, {event.country} · {event.distanceKm} km from {BASE_TOWN}
          </Text>
          <View className="mt-1 flex-row flex-wrap items-center gap-2">
            <Text
              className="rounded-full px-2 py-0.5 text-xs font-sans-bold"
              style={{ backgroundColor: surface.fill, color: surface.text }}
            >
              {event.surface}
            </Text>
            <Text className="text-xs font-sans-semibold text-muted-foreground">{event.type}</Text>
          </View>
        </View>
        <Image source={icons.chevronRight} className="size-4" resizeMode="contain" />
      </Pressable>
      <View className="flex-row items-center justify-end gap-3 px-3 pb-3">
        {conflicts.length > 0 && (
          <Text className="min-w-0 flex-1 text-xs font-sans-semibold text-destructive">
            Overlaps with {conflicts.map((conflict) => conflict.name).join(', ')}
          </Text>
        )}
        {actions.onAdd && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${isAdded ? 'Added' : 'Add'} ${event.name}`}
            accessibilityState={{ disabled: isAdded }}
            disabled={isAdded}
            onPress={() => actions.onAdd?.([event])}
            className={clsx(
              'min-h-11 shrink-0 flex-row items-center justify-center gap-1.5 rounded-xl border border-border px-4 active:opacity-70',
              isAdded && 'bg-black/5',
            )}
          >
            {isAdded && (
              <Text aria-hidden className="text-sm text-muted-foreground">
                ✓
              </Text>
            )}
            <Text
              className={clsx(
                'text-sm font-sans-bold',
                isAdded ? 'text-muted-foreground' : 'text-primary',
              )}
            >
              {isAdded ? 'Added' : 'Add'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}
