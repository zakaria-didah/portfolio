// Voice input. Where the browser can transcribe (Chrome, Edge, Safari) we use
// the Web Speech API; elsewhere we record audio and hand the clip back so a
// backend can transcribe it. Either way the mic is metered for the orb.

import { audioContext, meter } from './audio.js';

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const canRecord = Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

export const voiceInput = {
  available: Boolean(navigator.mediaDevices?.getUserMedia) && (Boolean(Recognition) || canRecord),
  transcribesLocally: Boolean(Recognition),
};

export class VoiceError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const MESSAGES = {
  blocked: 'Microphone access is blocked. Allow it in your browser’s site settings, or type your question.',
  'no-mic': 'I can’t find a microphone. Check that one is connected, or type your question.',
  'no-speech': 'I didn’t catch that. Tap the mic and try again, or type your question.',
  network: 'Voice typing needs your browser’s speech service, which isn’t reachable right now. Type your question instead.',
  failed: 'Voice input stopped unexpectedly. Try again, or type your question.',
};

const fromRecognition = (code) => ({
  'not-allowed': 'blocked',
  'service-not-allowed': 'blocked',
  'audio-capture': 'no-mic',
  'no-speech': 'no-speech',
  network: 'network',
}[code] ?? 'failed');

const fromMedia = (err) => ({
  NotAllowedError: 'blocked',
  SecurityError: 'blocked',
  NotFoundError: 'no-mic',
  OverconstrainedError: 'no-mic',
}[err?.name] ?? 'failed');

const error = (code) => new VoiceError(code, MESSAGES[code]);

const MAX_MS = 30000;

/**
 * Open the mic. Callbacks:
 *   onInterim(text)  live transcript while speaking
 *   onText(text)     final transcript (browser transcription)
 *   onAudio(blob)    recorded clip (when the browser can't transcribe)
 *   onError(VoiceError)
 *   onCancel()
 * Returns { level(), stop(), cancel() }.
 */
export function listen({ lang = 'en-US', onInterim, onText, onAudio, onError, onCancel }) {
  let stream = null;
  let analyser = null;
  let recognition = null;
  let recorder = null;
  let chunks = [];
  let finalText = '';
  let interimText = '';
  let failure = null;
  let state = 'starting'; // starting | live | stopping | done
  let cancelled = false;
  let limit = 0;

  function cleanup() {
    clearTimeout(limit);
    stream?.getTracks().forEach((t) => t.stop());
    stream = null;
    analyser = null;
  }

  function finish() {
    if (state === 'done') return;
    state = 'done';
    cleanup();
    if (cancelled) return onCancel?.();
    const text = `${finalText} ${interimText}`.trim();
    if (text) onText?.(text);
    else onError?.(failure ?? error('no-speech'));
  }

  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch (err) {
      state = 'done';
      if (!cancelled) onError?.(error(fromMedia(err)));
      return;
    }
    if (cancelled) {
      state = 'done';
      cleanup();
      return onCancel?.();
    }

    const ctx = audioContext();
    if (ctx) {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
    }

    if (Recognition) {
      recognition = new Recognition();
      recognition.lang = lang;
      recognition.interimResults = true;
      recognition.continuous = false; // ends on its own when you stop talking
      recognition.onresult = (e) => {
        let fin = '';
        let int = '';
        for (let i = 0; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) fin += r[0].transcript;
          else int += r[0].transcript;
        }
        finalText = fin.trim();
        interimText = int.trim();
        onInterim?.(`${finalText} ${interimText}`.trim());
      };
      recognition.onerror = (e) => {
        if (e.error !== 'aborted') failure = error(fromRecognition(e.error));
      };
      recognition.onend = finish;
      try {
        recognition.start();
      } catch {
        failure = error('failed');
        return finish();
      }
    } else {
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        if (state === 'done') return;
        state = 'done';
        const type = recorder.mimeType || 'audio/webm';
        cleanup();
        if (cancelled) return onCancel?.();
        if (!chunks.length) return onError?.(error('no-speech'));
        onAudio?.(new Blob(chunks, { type }));
      };
      recorder.start();
    }

    state = 'live';
    limit = setTimeout(() => session.stop(), MAX_MS);
  }

  const session = {
    level: () => (analyser ? meter(analyser) : 0),

    /** Finish and deliver what was heard. */
    stop() {
      if (state === 'starting') return session.cancel();
      if (state !== 'live') return;
      state = 'stopping';
      if (recognition) recognition.stop();
      else recorder?.stop();
    },

    /** Close the mic and throw away what was heard. */
    cancel() {
      if (state === 'done') return;
      cancelled = true;
      if (state === 'starting') return; // start() will clean up once the mic resolves
      if (recognition) recognition.abort();
      else if (recorder?.state === 'recording') recorder.stop();
      else finish();
    },
  };

  start();
  return session;
}
