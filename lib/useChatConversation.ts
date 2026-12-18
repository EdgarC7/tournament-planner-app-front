import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from './chat';
import { streamMockReply } from './mockChat';

export function useChatConversation() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isReplying, setIsReplying] = useState(false);
  const request = useRef<AbortController | null>(null);
  const nextId = useRef(0);

  useEffect(() => () => request.current?.abort(), []);

  function sendMessage(input: string, isQuickReply = false) {
    const text = input.trim();
    if (!text || request.current) return false;

    const controller = new AbortController();
    const id = ++nextId.current;
    const assistantId = `assistant-${id}`;
    request.current = controller;
    setIsReplying(true);
    setMessages((current) => [
      ...current,
      { id: `user-${id}`, role: 'user', parts: [{ type: 'text', text }] },
      { id: assistantId, role: 'assistant', parts: [] },
    ]);

    async function reply() {
      try {
        for await (const parts of streamMockReply(text, isQuickReply, controller.signal)) {
          if (controller.signal.aborted) return;
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantId ? { ...message, parts } : message,
            ),
          );
        }
      } catch {
        if (controller.signal.aborted) return;
        setMessages((current) =>
          current.map((message) =>
            message.id === assistantId
              ? {
                  ...message,
                  parts: [{ type: 'text', text: 'I couldn’t send a reply. Try again.' }],
                }
              : message,
          ),
        );
      } finally {
        if (request.current === controller && !controller.signal.aborted) {
          request.current = null;
          setIsReplying(false);
        }
      }
    }

    void reply();
    return true;
  }

  function clearConversation() {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setIsReplying(false);
  }

  return { messages, isReplying, sendMessage, clearConversation };
}
