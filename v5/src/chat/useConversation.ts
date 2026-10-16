import { useCallback, useEffect, useRef, useState } from 'react';
import type { CardId } from '../persona/profile';
import { chunked, GREETING, sleep } from './simulator';
import { createTransport } from './transport';
import type { ChatEvent, ChatMessage } from './types';

export type Phase = 'idle' | 'thinking' | 'speaking';

export interface Word {
  text: string;
  em: boolean;
  /** Punctuation after a highlight, kept out of the gradient: *1337*, */
  tail?: string;
}

export interface Turn {
  id: number;
  /** null for the greeting nobody asked for. */
  query: string | null;
  paragraphs: Word[][];
  card: CardId | null;
  done: boolean;
}

interface Run {
  id: number;
  abort: AbortController;
  query: string | null;
  said: string;
  settled: boolean;
}

type Source = (signal: AbortSignal) => AsyncIterable<ChatEvent>;

const plain = (text: string) => text.replace(/\*/g, '').replace(/\s+/g, ' ').trim();

function append(turn: Turn, word: Word, newParagraph: boolean): Turn {
  const paragraphs = newParagraph && turn.paragraphs.at(-1)!.length ? [...turn.paragraphs, []] : [...turn.paragraphs];
  paragraphs[paragraphs.length - 1] = [...paragraphs[paragraphs.length - 1], word];
  return { ...turn, paragraphs };
}

/**
 * The conversation: turns on screen, what the orb should be doing, and the
 * typesetter that releases words at a speaking pace however the stream arrives.
 */
export function useConversation(onWord: (word: string) => void) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [phase, setPhase] = useState<Phase>('idle');
  const [announcement, setAnnouncement] = useState('');
  const [transport] = useState(createTransport);
  const history = useRef<ChatMessage[]>([]);
  const run = useRef<Run | null>(null);
  const ids = useRef(0);
  const wordHook = useRef(onWord);

  useEffect(() => {
    wordHook.current = onWord;
  }, [onWord]);

  /** Record a finished (or interrupted) exchange so the next question has context. */
  const settle = (r: Run) => {
    if (r.settled) return;
    r.settled = true;
    if (r.query && r.said.trim()) {
      history.current.push({ role: 'user', content: r.query }, { role: 'assistant', content: plain(r.said) });
    }
  };

  const stop = useCallback(() => {
    const r = run.current;
    if (!r) return;
    r.abort.abort();
    settle(r);
    run.current = null;
    setTurns((prev) => prev.map((t) => (t.id === r.id ? { ...t, done: true } : t)));
    setPhase('idle');
  }, []);

  const play = useCallback(async (query: string | null, source: Source) => {
    const r: Run = { id: ++ids.current, abort: new AbortController(), query, said: '', settled: false };
    const { signal } = r.abort;
    run.current = r;
    setTurns((prev) => [...prev.slice(-1).map((t) => ({ ...t, done: true })), { id: r.id, query, paragraphs: [[]], card: null, done: false }]);
    setPhase('thinking');

    let pending = '';
    let ended = false;
    let wake: (() => void) | null = null;
    const nudge = () => {
      wake?.();
      wake = null;
    };

    const typeset = async () => {
      let emphasis = false;
      for (;;) {
        if (signal.aborted) return;
        // only release whole words: a chunk may end mid-word
        const m = pending.match(ended ? /^(\s*)(\S+)/ : /^(\s*)(\S+)(?=\s)/);
        if (!m) {
          if (ended) return;
          await new Promise<void>((resolve) => (wake = resolve));
          continue;
        }
        pending = pending.slice(m[0].length);
        let text = m[2];
        let tail = '';
        let em = emphasis;
        if (text.startsWith('*')) {
          text = text.slice(1);
          em = emphasis = true;
        }
        const close = text.indexOf('*');
        if (close >= 0) {
          tail = text.slice(close + 1).replace(/\*/g, '');
          text = text.slice(0, close);
          em = true;
          emphasis = false;
        }
        if (!text && !tail) continue;
        const word: Word = tail ? { text, em, tail } : { text, em };
        const paragraph = /\n\s*\n/.test(m[1]);
        setTurns((prev) => prev.map((t) => (t.id === r.id ? append(t, word, paragraph) : t)));
        setPhase('speaking');
        wordHook.current(text + tail);

        const backlog = pending.length / 6;
        let pause = Math.max(16, 54 - backlog * 2.5);
        const spoken = text + tail;
        if (/[.!?]["')]?$/.test(spoken)) pause += 240;
        else if (/[,;:]$/.test(spoken) || spoken === '—') pause += 110;
        try {
          await sleep(pause, signal);
        } catch {
          return;
        }
      }
    };

    const typing = typeset();
    try {
      for await (const event of source(signal)) {
        if (event.type === 'token') {
          pending += event.text;
          r.said += event.text;
          nudge();
        } else {
          const card = event.card;
          setTurns((prev) => prev.map((t) => (t.id === r.id ? { ...t, card } : t)));
        }
      }
    } catch (error) {
      if (!signal.aborted) {
        console.error('[chat]', error);
        const sorry = ' Something went sideways on my end. Ask me again?';
        pending += sorry;
        r.said += sorry;
      }
    }
    ended = true;
    nudge();
    await typing;
    if (run.current !== r) return;

    settle(r);
    run.current = null;
    setTurns((prev) => prev.map((t) => (t.id === r.id ? { ...t, done: true } : t)));
    setPhase('idle');
    setAnnouncement(plain(r.said));
  }, []);

  const ask = useCallback(
    (question: string) => {
      const q = question.trim();
      if (!q) return;
      stop();
      const messages: ChatMessage[] = [...history.current, { role: 'user', content: q }];
      void play(q, (signal) => transport.stream(messages, signal));
    },
    [play, stop, transport],
  );

  const greet = useCallback(() => {
    void play(null, (signal) => chunked(GREETING, signal));
  }, [play]);

  return { turns, phase, announcement, ask, stop, greet };
}
