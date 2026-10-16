/**
 * Where answers come from. With no endpoint configured the simulator answers locally;
 * set VITE_CHAT_ENDPOINT (e.g. /api/chat) and replies stream from your own backend.
 *
 * Contract for the endpoint:
 *   POST { messages: [{ role: 'user' | 'assistant', content: string }] }
 *   Respond with text/event-stream, one JSON object per `data:` line:
 *     data: {"type":"token","text":"I'm "}
 *     data: {"type":"card","card":"mediflow"}      (optional, see persona/profile.ts CardId)
 *     data: [DONE]
 *   Also understood: {"token":"..."}, {"delta":"..."}, OpenAI-style {"choices":[{"delta":{"content":"..."}}]},
 *   a non-JSON data line (taken as raw text), and plain text/plain streaming.
 */
import type { CardId } from '../persona/profile';
import { cards } from '../persona/profile';
import { cardFor, createSimulator } from './simulator';
import type { ChatEvent, ChatMessage, ChatTransport } from './types';

function isCard(value: unknown): value is CardId {
  return typeof value === 'string' && value in cards;
}

function parseData(data: string): ChatEvent | null {
  let json: unknown;
  try {
    json = JSON.parse(data);
  } catch {
    return { type: 'token', text: data };
  }
  if (typeof json === 'string') return { type: 'token', text: json };
  if (!json || typeof json !== 'object') return null;
  const o = json as Record<string, any>;
  if (o.type === 'card') return isCard(o.card) ? { type: 'card', card: o.card } : null;
  const text = o.text ?? o.token ?? o.delta ?? o.content ?? o.choices?.[0]?.delta?.content;
  return typeof text === 'string' && text ? { type: 'token', text } : null;
}

export function httpTransport(endpoint: string): ChatTransport {
  return {
    async *stream(messages: ChatMessage[], signal: AbortSignal) {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify({ messages }),
        signal,
      });
      if (!res.ok || !res.body) throw new Error(`chat endpoint answered ${res.status}`);

      const sse = res.headers.get('content-type')?.includes('text/event-stream');
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      try {
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          if (!sse) {
            yield { type: 'token', text: value };
            continue;
          }
          buffer += value.replace(/\r\n?/g, '\n');
          let end: number;
          while ((end = buffer.indexOf('\n\n')) >= 0) {
            const block = buffer.slice(0, end);
            buffer = buffer.slice(end + 2);
            const data = block
              .split('\n')
              .filter((line) => line.startsWith('data:'))
              .map((line) => line.slice(5).replace(/^ /, ''))
              .join('\n');
            if (!data) continue;
            if (data === '[DONE]') return;
            const event = parseData(data);
            if (event) yield event;
          }
        }
      } finally {
        reader.releaseLock();
      }
    },
  };
}

/** If the endpoint fails before saying anything, answer locally instead of showing an error. */
function withFallback(primary: ChatTransport, fallback: ChatTransport): ChatTransport {
  return {
    async *stream(messages, signal) {
      let spoke = false;
      try {
        for await (const event of primary.stream(messages, signal)) {
          spoke = true;
          yield event;
        }
      } catch (error) {
        if (signal.aborted) throw error;
        console.warn('[chat] endpoint failed, answering locally:', error);
        if (!spoke) yield* fallback.stream(messages, signal);
        else yield { type: 'token', text: ' …the line dropped. Ask me again?' };
      }
    },
  };
}

/** Give a real model the same cards the simulator shows, unless the server picks its own. */
function withCards(inner: ChatTransport): ChatTransport {
  return {
    async *stream(messages, signal) {
      const question = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
      const suggested = cardFor(question);
      let carded = false;
      for await (const event of inner.stream(messages, signal)) {
        if (event.type === 'card') carded = true;
        yield event;
        if (!carded && suggested && event.type === 'token') {
          carded = true;
          yield { type: 'card', card: suggested };
        }
      }
    },
  };
}

export function createTransport(): ChatTransport {
  const simulator = createSimulator();
  const endpoint = import.meta.env.VITE_CHAT_ENDPOINT as string | undefined;
  if (!endpoint) return simulator;
  return withFallback(withCards(httpTransport(endpoint)), simulator);
}
