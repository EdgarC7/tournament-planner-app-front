import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { router } from 'expo-router';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  type TextInput,
  View,
} from 'react-native';
import { SafeAreaView as RNSafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { styled } from 'nativewind';
import { useCalendarSchedule } from '../../../components/CalendarScheduleProvider';
import CalendarTournamentSheet from '../../../components/CalendarTournamentSheet';
import ChatInput from '../../../components/chat/ChatInput';
import HistorySheet from '../../../components/chat/HistorySheet';
import MessageBubble from '../../../components/chat/MessageBubble';
import type { TournamentActions } from '../../../components/chat/TournamentCard';
import { components, spacing } from '../../../constants/theme';
import type { ChatMessage } from '../../../lib/chat';
import { EXAMPLE_PROMPTS } from '../../../lib/mockChat';
import {
  BASE_TOWN,
  resolveTournaments,
  type ChatTournament,
} from '../../../lib/mockTournamentCatalog';
import { getConflicts } from '../../../lib/tournaments';
import { useChatConversation } from '../../../lib/useChatConversation';

const SafeAreaView = styled(RNSafeAreaView);
const tabBar = components.tabBar;
const headerButton =
  'min-h-11 justify-center rounded-full border border-border px-3 active:opacity-70';

export default function Chat() {
  const { tournaments, isConnected, addDemoTournaments } = useCalendarSchedule();
  const { messages, isReplying, sendMessage, clearConversation } = useChatConversation();
  const [draft, setDraft] = useState('');
  const [historyVisible, setHistoryVisible] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<ChatTournament>();
  const [toast, setToast] = useState<{ event: ChatTournament; message: string }>();
  const [keyboardVisible, setKeyboardVisible] = useState(() => Keyboard.isVisible());
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const lastScrolledMessages = useRef<ChatMessage[] | null>(null);
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    const show = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      () => setKeyboardVisible(true),
    );
    const hide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardVisible(false),
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(undefined), 7000);
    return () => clearTimeout(timer);
  }, [toast]);

  function saveTournaments(events: ChatTournament[], isTour = false) {
    const additions = events.filter((event) => !tournaments.some((saved) => saved.id === event.id));
    if (!additions.length) return;
    addDemoTournaments(additions);
    setToast({
      event: additions[0],
      message: isTour ? 'Tour added to calendar' : 'Added to calendar',
    });
  }

  function startNewChat() {
    Keyboard.dismiss();
    clearConversation();
    setDraft('');
    setToast(undefined);
  }

  function handleQuickReply(option: string, tournamentIds: readonly string[]) {
    if (!sendMessage(option, true)) return;
    Keyboard.dismiss();
    if (option === 'Add all 4') saveTournaments(resolveTournaments(tournamentIds), true);
  }

  const actions: TournamentActions = {
    onAdd: isConnected ? undefined : saveTournaments,
    onOpen: (event) => {
      Keyboard.dismiss();
      setSelectedEvent(event);
    },
  };

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="border-b border-border">
          <View className="mx-auto w-full max-w-[720px] flex-row flex-wrap items-center justify-between gap-2 px-5 py-3">
            <Text accessibilityRole="header" className="text-3xl font-sans-extrabold text-primary">
              Assistant
            </Text>
            <View className="flex-row flex-wrap gap-2">
              <Pressable accessibilityRole="button" onPress={startNewChat} className={headerButton}>
                <Text className="text-sm font-sans-bold text-primary">New chat</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  Keyboard.dismiss();
                  setHistoryVisible(true);
                }}
                className={headerButton}
              >
                <Text className="text-sm font-sans-bold text-primary">History</Text>
              </Pressable>
            </View>
          </View>
        </View>

        <FlatList
          ref={listRef}
          className="mx-auto w-full max-w-[720px] flex-1"
          contentContainerClassName="gap-5 px-5 py-4"
          data={messages}
          keyExtractor={(message) => message.id}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (!messages.length || lastScrolledMessages.current === messages) return;
            lastScrolledMessages.current = messages;
            listRef.current?.scrollToEnd({ animated: false });
          }}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              actions={actions}
              onQuickReply={handleQuickReply}
              isReplying={isReplying}
            />
          )}
          ListEmptyComponent={
            <View className="gap-4 py-8">
              <Text accessibilityRole="header" className="text-2xl font-sans-bold text-primary">
                Where do you want to play next?
              </Text>
              {isConnected && (
                <Text className="text-sm text-muted-foreground">
                  Assistant suggestions are a demo. To save an event, browse tournaments in
                  Calendar.
                </Text>
              )}
              <View className="items-start gap-2">
                {EXAMPLE_PROMPTS.map((example) => (
                  <Pressable
                    key={example.label}
                    accessibilityRole="button"
                    onPress={() => {
                      setDraft(example.text);
                      inputRef.current?.focus();
                    }}
                    className={headerButton}
                  >
                    <Text className="text-sm font-sans-semibold text-primary">{example.label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          }
        />

        <View
          className="border-t border-border bg-background"
          style={{
            paddingBottom: keyboardVisible
              ? spacing[2]
              : tabBar.height + Math.max(insets.bottom, tabBar.horizontalInset) + spacing[2],
          }}
        >
          <View className="mx-auto w-full max-w-[720px] gap-2 px-5 pt-2">
            {toast && (
              <View className="flex-row flex-wrap items-center justify-between gap-x-3 rounded-xl border border-border bg-black/5 px-3">
                <Text
                  accessibilityLiveRegion="polite"
                  className="py-2 text-sm font-sans-semibold text-primary"
                >
                  {toast.message}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    Keyboard.dismiss();
                    setToast(undefined);
                    router.push({
                      pathname: '/(tabs)/calendar',
                      params: {
                        year: String(toast.event.start.year()),
                        tournament: toast.event.id,
                      },
                    });
                  }}
                  className="min-h-11 justify-center active:opacity-70"
                >
                  <Text className="text-sm font-sans-bold text-primary underline">
                    View calendar
                  </Text>
                </Pressable>
              </View>
            )}
            <ChatInput
              inputRef={inputRef}
              draft={draft}
              isReplying={isReplying}
              onChange={setDraft}
              onSend={() => {
                if (sendMessage(draft)) {
                  setDraft('');
                  Keyboard.dismiss();
                }
              }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>

      <HistorySheet visible={historyVisible} onClose={() => setHistoryVisible(false)} />
      <CalendarTournamentSheet
        event={selectedEvent}
        conflicts={selectedEvent ? getConflicts(selectedEvent, tournaments) : []}
        extraDetails={
          selectedEvent ? [[`Distance from ${BASE_TOWN}`, `${selectedEvent.distanceKm} km`]] : []
        }
        onClose={() => setSelectedEvent(undefined)}
      />
    </SafeAreaView>
  );
}
