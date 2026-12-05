// The one place the chat talks to a backend.
//
// Until chatUrl is set, replies come from the mock in mock.js.
// The real backend should answer POST chatUrl with newline-delimited JSON
// (one event per line), using the same events the mock yields:
//
//   {"type":"status","text":"Finding photos from NullHat"}   optional, before text
//   {"type":"text","delta":"NullHat was a hacking event "}   repeated
//   {"type":"block","block":{"type":"gallery", ...}}         gallery | cards | facts | links
//   {"type":"audio","url":"/tts/abc.mp3"}                    optional, a spoken version
//   {"type":"suggestions","items":["Tell me about ..."]}     optional
//   {"type":"done"}
//   {"type":"error","message":"..."}
//
// See data/persona.js for the exact shape of each block.

import { mockReply } from './mock.js';

export const config = {
  chatUrl: null, // e.g. '/api/chat'
  transcribeUrl: null, // e.g. '/api/transcribe': POST audio, respond {"text": "..."}
};

/**
 * Stream the reply to a conversation.
 * @param {{role: 'user'|'assistant', text: string}[]} messages
 */
export async function* streamReply(messages, { signal } = {}) {
  if (!config.chatUrl) {
    yield* mockReply(messages, { signal });
    return;
  }

  const res = await fetch(config.chatUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json', accept: 'application/x-ndjson' },
    body: JSON.stringify({ messages: messages.map(({ role, text }) => ({ role, content: text })) }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error(`Chat request failed (${res.status})`);

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    let nl;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (line) yield JSON.parse(line);
    }
  }
  if (buffer.trim()) yield JSON.parse(buffer);
}

export class VoiceUnavailable extends Error {}

/** Turn recorded audio into text. Used when the browser can't transcribe on its own. */
export async function transcribe(blob, { signal } = {}) {
  if (!config.transcribeUrl) throw new VoiceUnavailable('No transcription backend configured');
  const res = await fetch(config.transcribeUrl, {
    method: 'POST',
    headers: { 'content-type': blob.type || 'audio/webm' },
    body: blob,
    signal,
  });
  if (!res.ok) throw new Error(`Transcription failed (${res.status})`);
  const { text } = await res.json();
  return text ?? '';
}
