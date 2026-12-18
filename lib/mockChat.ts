import type { MessagePart } from './chat';

export const MOSBACH_PROMPT =
  "Hi, I'm thinking of going to Germany from June to August and I want to play a tour during those dates. I'll mainly be based in Mosbach (southern Germany). I'd like to see suggestions near there, but don't limit yourself. I'd like a tour of 4 tournaments; if you find more, tell me which ones exist and then give me suggestions.";

export const EXAMPLE_PROMPTS = [
  { label: 'Tournaments in Germany this summer', text: MOSBACH_PROMPT },
  { label: 'Challengers near me', text: 'Challengers near me' },
  { label: 'A 3-tournament clay tour', text: 'A 3-tournament clay tour' },
];

export const MOCK_HISTORY = [
  { id: 'germany', title: 'Germany tour Jun–Aug', daysAgo: 2 },
  { id: 'clay', title: 'Clay tournaments in Europe', daysAgo: 7 },
  { id: 'hard', title: 'Hard-court options in winter', daysAgo: 15 },
];

const intro =
  "I found 7 tournaments in Germany between June and August. Here's a 4-tournament tour that keeps you close to Mosbach, plus a few other options.";

const quickReplies = {
  'Closer to Mosbach':
    'Heilbronn and Heidelberg are the closest options, at 45 km and 55 km from Mosbach.',
  'Clay only':
    'Keep Heilbronn, Heidelberg, and Mannheim. Swap Pforzheim for Schwäbisch Hall to make all four clay.',
  'Add all 4': 'All four tournaments are in your calendar.',
};

const recommendation: MessagePart[] = [
  {
    type: 'tour',
    tournamentIds: ['heilbronn-open', 'neckar-cup', 'kurpfalz-challenger', 'enz-valley-open'],
  },
  {
    type: 'tournament_list',
    title: 'Other options',
    tournamentIds: ['karlsruhe-open', 'hohenlohe-open', 'hamburg-summer-challenger'],
  },
  { type: 'chips', options: Object.keys(quickReplies) },
];

const demoReply = 'This is a demo, so I can only answer the Mosbach example for now.';

function normalize(text: string) {
  return text.toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
}

function wait(ms: number, signal: AbortSignal) {
  return new Promise<boolean>((resolve) => {
    if (signal.aborted) {
      resolve(false);
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', cancel);
      resolve(true);
    }, ms);

    function cancel() {
      clearTimeout(timer);
      resolve(false);
    }

    signal.addEventListener('abort', cancel, { once: true });
  });
}

// Each yield is a snapshot of the assistant message parts so far.
export async function* streamMockReply(
  text: string,
  isQuickReply: boolean,
  signal: AbortSignal,
): AsyncGenerator<MessagePart[]> {
  const isMosbach = normalize(text) === normalize(MOSBACH_PROMPT);
  if (!(await wait(isMosbach ? 1000 : 400, signal))) return;

  if (isMosbach) {
    for (let index = 1; index <= intro.length; index += 1) {
      if (!(await wait(14, signal))) return;
      yield [{ type: 'text', text: intro.slice(0, index) }];
    }
    yield [{ type: 'text', text: intro }, ...recommendation];
    return;
  }

  const quickReply = Object.entries(quickReplies).find(([option]) => option === text)?.[1];
  yield [{ type: 'text', text: isQuickReply ? (quickReply ?? demoReply) : demoReply }];
}
