import type { CardId } from '../persona/profile';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** What a transport streams back: text as it arrives, and optionally a card to float beside the orb. */
export type ChatEvent = { type: 'token'; text: string } | { type: 'card'; card: CardId };

/**
 * Anything that can answer. The local simulator and the HTTP/SSE client both implement this,
 * so a WebSocket client would too: yield events until the reply is complete, stop on abort.
 */
export interface ChatTransport {
  stream(messages: ChatMessage[], signal: AbortSignal): AsyncIterable<ChatEvent>;
}
