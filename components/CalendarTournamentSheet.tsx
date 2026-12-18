import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clsx } from 'clsx';
import type { CalendarTournament } from '../lib/tournaments';

export default function CalendarTournamentSheet({
  event,
  options = [],
  conflicts,
  extraDetails = [],
  actions,
  onSelect,
  onClose,
}: {
  event: CalendarTournament | undefined;
  options?: CalendarTournament[];
  conflicts: CalendarTournament[];
  extraDetails?: [string, string][];
  actions?: ReactNode;
  onSelect?: (event: CalendarTournament) => void;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const details = event
    ? [
        ['Starts', event.start.format('MMMM D, YYYY')],
        ['Ends', event.end.format('MMMM D, YYYY')],
        ['Location', `${event.location}, ${event.country}`],
        ['Surface', event.surface],
        ['Category', event.type],
        ['Status', event.status],
        ['Registration deadline', event.deadline?.format('MMMM D, YYYY') ?? 'Not set'],
        ...extraDetails,
      ]
    : [];

  return (
    <Modal visible={event !== undefined} transparent animationType="slide" onRequestClose={onClose}>
      <View className="modal-overlay">
        <Pressable className="absolute inset-0" accessible={false} aria-hidden onPress={onClose} />
        <View
          className="modal-container"
          style={{ paddingBottom: insets.bottom }}
          accessibilityViewIsModal
        >
          <View className="modal-header gap-3">
            <Text accessibilityRole="header" className="modal-title flex-1">
              {event?.name}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              className="min-h-11 justify-center rounded-full border border-border px-4 active:opacity-70"
            >
              <Text className="text-sm font-sans-bold text-primary">Close</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerClassName="modal-body">
            {options.length > 1 && onSelect && (
              <View className="gap-2">
                <Text className="text-sm font-sans-bold text-primary">
                  Tournaments for this date
                </Text>
                {options.map((option) => (
                  <Pressable
                    key={option.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected: option.id === event?.id }}
                    onPress={() => onSelect(option)}
                    className={clsx(
                      'min-h-11 justify-center rounded-xl border border-border px-3 py-2',
                      option.id === event?.id && 'bg-primary',
                    )}
                  >
                    <Text
                      className={clsx(
                        'text-sm font-sans-semibold',
                        option.id === event?.id ? 'text-background' : 'text-primary',
                      )}
                    >
                      {option.name}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
            {conflicts.length > 0 && (
              <View className="gap-1 rounded-xl border border-destructive/30 bg-destructive/5 p-3">
                <Text className="text-sm font-sans-bold text-destructive">Scheduling conflict</Text>
                <Text className="text-sm font-sans-medium text-primary">
                  Overlaps with {conflicts.map((conflict) => conflict.name).join(', ')}.
                </Text>
              </View>
            )}
            <View className="gap-3">
              {details.map(([label, value]) => (
                <View key={label} className="flex-row flex-wrap justify-between gap-x-4 gap-y-1">
                  <Text className="text-sm font-sans-medium text-muted-foreground">{label}</Text>
                  <Text className="text-sm font-sans-bold text-primary">{value}</Text>
                </View>
              ))}
            </View>
            {actions}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
