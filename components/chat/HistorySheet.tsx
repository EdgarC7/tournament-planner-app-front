import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MOCK_HISTORY } from '../../lib/mockChat';

export default function HistorySheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const [conversations, setConversations] = useState(MOCK_HISTORY);
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View className="modal-overlay">
        <Pressable className="absolute inset-0" accessible={false} aria-hidden onPress={onClose} />
        <View
          className="modal-container"
          style={{ paddingBottom: insets.bottom }}
          accessibilityViewIsModal
        >
          <View className="modal-header gap-3">
            <Text accessibilityRole="header" className="modal-title flex-1">
              History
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
            {conversations.length === 0 && (
              <Text className="text-sm font-sans-medium text-primary">No past conversations.</Text>
            )}
            {conversations.map((conversation) => (
              <View
                key={conversation.id}
                className="flex-row items-center gap-3 border-b border-border"
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={onClose}
                  className="min-h-11 flex-1 justify-center gap-1 pb-3 active:opacity-70"
                >
                  <Text className="text-sm font-sans-bold text-primary">{conversation.title}</Text>
                  <Text className="text-xs font-sans-medium text-muted-foreground">
                    {conversation.daysAgo} days ago
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${conversation.title}`}
                  onPress={() =>
                    setConversations((current) =>
                      current.filter(({ id }) => id !== conversation.id),
                    )
                  }
                  className="min-h-11 justify-center px-2 active:opacity-70"
                >
                  <Text className="text-sm font-sans-semibold text-destructive">Delete</Text>
                </Pressable>
              </View>
            ))}
            <Text className="text-sm font-sans-medium text-muted-foreground">
              Chats are deleted automatically after 30 days.
            </Text>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
