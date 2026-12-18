export type MessagePart =
  | { type: 'text'; text: string }
  | { type: 'tour'; tournamentIds: string[] }
  | { type: 'tournament_list'; title?: string; tournamentIds: string[] }
  | { type: 'chips'; options: string[] };

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  parts: MessagePart[];
};
