import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { clsx } from 'clsx';
import type { ChatMessage } from '../../lib/chat';
import { resolveTournaments } from '../../lib/mockTournamentCatalog';
import TournamentCard, { type TournamentActions } from './TournamentCard';
import TourBlock from './TourBlock';

function ThinkingIndicator() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setStep((current) => (current + 1) % 3), 180);
    return () => clearInterval(timer);
  }, []);

  return (
    <View
      accessible
      accessibilityLabel="Assistant is thinking"
      accessibilityLiveRegion="polite"
      className="h-7 flex-row items-center gap-1.5"
    >
      {[0, 1, 2].map((dot) => (
        <View
          key={dot}
          className={clsx('size-1.5 rounded-full bg-primary', dot !== step && 'opacity-25')}
        />
      ))}
    </View>
  );
}

export default function MessageBubble({
  message,
  actions,
  onQuickReply,
  isReplying,
}: {
  message: ChatMessage;
  actions: TournamentActions;
  onQuickReply: (option: string, tournamentIds: readonly string[]) => void;
  isReplying: boolean;
}) {
  const isUser = message.role === 'user';
  if (message.parts.length === 0) return <ThinkingIndicator />;

  return (
    <View
      className={
        isUser
          ? 'max-w-[88%] self-end rounded-2xl rounded-br-md bg-primary px-4 py-3'
          : 'gap-4 self-stretch'
      }
    >
      {message.parts.map((part, index) => {
        switch (part.type) {
          case 'text':
            return (
              <Text
                key={index}
                className={clsx('text-base font-sans', isUser ? 'text-background' : 'text-primary')}
              >
                {part.text}
              </Text>
            );
          case 'tour':
            return (
              <TourBlock
                key={index}
                events={resolveTournaments(part.tournamentIds)}
                actions={actions}
              />
            );
          case 'tournament_list':
            return (
              <View key={index} className="gap-2">
                {part.title && (
                  <Text
                    accessibilityRole="header"
                    className="text-base font-sans-bold text-primary"
                  >
                    {part.title}
                  </Text>
                )}
                {resolveTournaments(part.tournamentIds).map((event) => (
                  <TournamentCard key={event.id} event={event} actions={actions} />
                ))}
              </View>
            );
          case 'chips':
            return (
              <View key={index} className="flex-row flex-wrap gap-2">
                {part.options
                  .filter((option) => actions.onAdd || option !== 'Add all 4')
                  .map((option) => (
                    <Pressable
                      key={option}
                      accessibilityRole="button"
                      accessibilityState={{ disabled: isReplying }}
                      disabled={isReplying}
                      onPress={() =>
                        onQuickReply(
                          option,
                          message.parts.find((item) => item.type === 'tour')?.tournamentIds ?? [],
                        )
                      }
                      className={clsx(
                        'min-h-11 justify-center rounded-full border border-border px-3 active:opacity-70',
                        isReplying && 'opacity-50',
                      )}
                    >
                      <Text className="text-sm font-sans-semibold text-primary">{option}</Text>
                    </Pressable>
                  ))}
              </View>
            );
        }
      })}
    </View>
  );
}
