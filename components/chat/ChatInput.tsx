import { Pressable, Text, TextInput, View } from 'react-native';
import type { ComponentRef, Ref } from 'react';
import { clsx } from 'clsx';
import { colors } from '../../constants/theme';

export default function ChatInput({
  inputRef,
  draft,
  isReplying,
  onChange,
  onSend,
}: {
  inputRef: Ref<ComponentRef<typeof TextInput>>;
  draft: string;
  isReplying: boolean;
  onChange: (text: string) => void;
  onSend: () => void;
}) {
  const disabled = !draft.trim() || isReplying;

  return (
    <View className="flex-row items-end gap-2">
      <TextInput
        ref={inputRef}
        accessibilityLabel="Message"
        placeholder="Ask about tournaments..."
        placeholderTextColor={colors.mutedForeground}
        value={draft}
        onChangeText={onChange}
        multiline
        textAlignVertical="top"
        className="max-h-32 min-h-11 flex-1 rounded-2xl border border-border px-3 py-2.5 text-base font-sans text-primary"
      />
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={onSend}
        className={clsx(
          'min-h-11 justify-center rounded-xl px-4 active:opacity-70',
          disabled ? 'bg-black/5' : 'bg-primary',
        )}
      >
        <Text
          className={clsx(
            'text-sm font-sans-bold',
            disabled ? 'text-muted-foreground' : 'text-background',
          )}
        >
          Send
        </Text>
      </Pressable>
    </View>
  );
}
