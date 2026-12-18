import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCalendarSchedule } from './CalendarScheduleProvider';
import { formatDateRange } from '../lib/utils';
import type { Tournament } from '../lib/tournaments';

export default function TournamentCatalogSheet({ onClose }: { onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { tournaments, browseCatalog, saveEvent, isSaving, error } = useCalendarSchedule();
  const [catalog, setCatalog] = useState<Tournament[]>();
  const [loadError, setLoadError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    browseCatalog(controller.signal).then(
      (events) => {
        if (!controller.signal.aborted) setCatalog(events);
      },
      () => {
        if (!controller.signal.aborted) setLoadError(true);
      },
    );
    return () => controller.abort();
  }, [attempt, browseCatalog]);

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View className="modal-overlay">
        <Pressable className="absolute inset-0" accessible={false} aria-hidden onPress={onClose} />
        <View
          className="modal-container"
          style={{ paddingBottom: insets.bottom }}
          accessibilityViewIsModal
        >
          <View className="modal-header gap-3">
            <Text accessibilityRole="header" className="modal-title flex-1">
              Tournaments
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onClose}
              className="min-h-11 justify-center rounded-full border border-border px-4"
            >
              <Text className="font-sans-bold text-primary">Close</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerClassName="modal-body">
            {error && (
              <Text accessibilityRole="alert" className="text-destructive">
                {error}
              </Text>
            )}
            {loadError ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setLoadError(false);
                  setAttempt((current) => current + 1);
                }}
              >
                <Text className="font-sans-bold text-destructive">
                  Could not load tournaments. Retry
                </Text>
              </Pressable>
            ) : !catalog ? (
              <Text accessibilityLiveRegion="polite">Loading tournaments…</Text>
            ) : catalog.length === 0 ? (
              <Text>No tournaments in the catalog yet.</Text>
            ) : (
              catalog.map((event) => {
                const saved = tournaments.some(({ id }) => id === event.id);
                return (
                  <View
                    key={event.id}
                    className="flex-row items-center gap-3 border-b border-border pb-3"
                  >
                    <View className="min-w-0 flex-1 gap-1">
                      <Text className="font-sans-bold text-primary">{event.name}</Text>
                      <Text className="text-sm text-muted-foreground">
                        {formatDateRange(event.startDate, event.endDate)},{' '}
                        {String(event.startDate).slice(0, 4)} · {event.location}, {event.country}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`${saved ? 'Added' : 'Add'} ${event.name}`}
                      accessibilityState={{ disabled: saved || isSaving }}
                      disabled={saved || isSaving}
                      onPress={() => void saveEvent(event.id)}
                      className="min-h-11 justify-center rounded-xl border border-border px-3"
                    >
                      <Text className="font-sans-bold text-primary">{saved ? 'Added' : 'Add'}</Text>
                    </Pressable>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
