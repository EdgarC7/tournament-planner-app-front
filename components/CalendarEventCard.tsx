import { Image, Pressable, Text, View } from 'react-native';
import { icons } from '../constants/icons';
import {
  formatTournamentDates,
  getSurfaceColors,
  type CalendarTournament,
} from '../lib/tournaments';

export default function CalendarEventCard({
  event,
  isNext,
  onPress,
}: {
  event: CalendarTournament;
  isNext: boolean;
  onPress: () => void;
}) {
  const surface = getSurfaceColors(event.surface);
  const dates = formatTournamentDates(event.start, event.end);
  const location = `${event.location}, ${event.country}`;

  return (
    <Pressable
      className="next-event-card active:opacity-70"
      accessibilityRole="button"
      accessibilityLabel={[
        isNext && 'Next tournament',
        event.name,
        dates,
        location,
        event.surface,
        event.type,
        event.status,
      ]
        .filter(Boolean)
        .join('. ')}
      onPress={onPress}
    >
      <View className="flex-row items-center gap-3 p-3">
        <View className="min-w-0 flex-1 gap-1">
          <View className="flex-row flex-wrap items-center gap-2">
            <Text className="text-base font-sans-bold text-primary">{event.name}</Text>
            {isNext && (
              <Text className="rounded-full bg-accent px-2 py-0.5 text-xs font-sans-bold text-primary">
                Next
              </Text>
            )}
          </View>
          <Text className="text-sm font-sans-semibold text-primary">{dates}</Text>
          <Text className="text-sm font-sans-medium text-muted-foreground">{location}</Text>
        </View>
        <Image source={icons.chevronRight} style={{ width: 16, height: 16 }} resizeMode="contain" />
      </View>
      <View className="flex-row flex-wrap items-center gap-2 border-t border-border px-3 py-2">
        <Text
          className="rounded-full px-2 py-0.5 text-xs font-sans-bold"
          style={{ backgroundColor: surface.fill, color: surface.text }}
        >
          {event.surface}
        </Text>
        <Text className="text-xs font-sans-semibold text-primary">{event.type}</Text>
        <Text className="ml-auto text-xs font-sans-semibold text-muted-foreground">
          {event.status}
        </Text>
      </View>
    </Pressable>
  );
}
