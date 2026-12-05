// A stand-in for the real backend. It routes the question to a scripted
// answer and streams it with the same events the real API will send.

import { intents, answers, fallback } from '../data/persona.js';

const normalize = (s) =>
  s.toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/[^a-z0-9+_ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Pick the answer id for a question. Exported for tests. */
export function route(question) {
  const text = ` ${normalize(question)} `;
  const tokens = new Set(text.trim().split(' '));
  const hit = (k) => (k.includes(' ') ? text.includes(` ${k} `) : tokens.has(k));

  let best = null;
  let bestScore = 0;
  for (const intent of intents) {
    let score = 0;
    for (const k of intent.names) if (hit(k)) score += 3;
    for (const k of intent.words) if (hit(k)) score += 1;
    if (score > bestScore) {
      best = intent.id;
      bestScore = score;
    }
  }
  return best;
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('Aborted', 'AbortError'));
    }, { once: true });
  });
}

export async function* mockReply(messages, { signal } = {}) {
  const question = [...messages].reverse().find((m) => m.role === 'user')?.text ?? '';
  const answer = answers[route(question)] ?? fallback;

  yield { type: 'status', text: answer.status ?? 'Thinking' };
  await wait(500 + Math.random() * 500, signal);

  for (const part of answer.text.match(/\S+\s*/g) ?? []) {
    yield { type: 'text', delta: part };
    await wait(16 + Math.random() * 30 + (/[.,:!?]\s*$/.test(part) ? 110 : 0), signal);
  }

  for (const block of answer.blocks ?? []) {
    await wait(180, signal);
    yield { type: 'block', block };
  }

  if (answer.suggestions?.length) yield { type: 'suggestions', items: answer.suggestions };
  yield { type: 'done' };
}
