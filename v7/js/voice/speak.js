// Spoken replies. If the backend sends an audio URL (for example a clone of
// my real voice) we play it and meter the actual waveform. Otherwise the
// browser's speech synthesis reads the text, and since its audio can't be
// metered, a syllable-rate envelope stands in for the level.

import { audioContext, meter } from './audio.js';

const synth = window.speechSynthesis;
export const canSpeak = Boolean(synth) || typeof Audio !== 'undefined';

// Put a voice name here to force it (see speechSynthesis.getVoices()).
const PREFERRED_VOICE = '';

function pickVoice() {
  const voices = synth?.getVoices() ?? [];
  if (PREFERRED_VOICE) {
    const exact = voices.find((v) => v.name === PREFERRED_VOICE);
    if (exact) return exact;
  }
  const english = voices.filter((v) => /^en(-|_|$)/i.test(v.lang));
  const score = (v) =>
    (/natural|neural|premium|enhanced/i.test(v.name) ? 4 : 0) +
    (/^(google|microsoft|apple)/i.test(v.name) ? 1 : 0) +
    (/^en-(us|gb)$/i.test(v.lang) ? 1 : 0);
  return english.sort((a, b) => score(b) - score(a))[0] ?? null;
}

/** Speakable text: no URLs or emails read out letter by letter. */
function clean(text) {
  return text
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\S+@\S+\.\S+/g, 'my email')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Short chunks: Chrome stops long utterances after about 15 seconds. */
function chunk(text, max = 180) {
  const sentences = text.match(/[^.!?]+[.!?]+["’”)]*\s*|[^.!?]+$/g) ?? [text];
  const out = [];
  let cur = '';
  for (const s of sentences) {
    if ((cur + s).length > max && cur) {
      out.push(cur.trim());
      cur = '';
    }
    cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function speakText(text, { onStart, onEnd }) {
  const parts = chunk(clean(text));
  const voice = pickVoice();
  let talking = false;
  let started = false;
  let stopped = false;
  let lastWord = -1e9;
  const t0 = performance.now();

  const end = (reason) => {
    if (stopped) return;
    stopped = true;
    talking = false;
    onEnd?.(reason);
  };

  parts.forEach((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    }
    u.rate = 1.02;
    u.onstart = () => {
      talking = true;
      if (!started) {
        started = true;
        onStart?.();
      }
    };
    u.onboundary = () => { lastWord = performance.now(); };
    u.onend = () => {
      talking = false;
      if (i === parts.length - 1) end('done');
    };
    u.onerror = (e) => {
      if (e.error !== 'interrupted' && e.error !== 'canceled') end('error');
    };
    synth.speak(u);
  });
  if (!parts.length) end('done');

  return {
    level() {
      if (!talking) return 0;
      const now = performance.now();
      const t = (now - t0) / 1000;
      // Roughly four syllables a second, with a little drift so it never loops.
      const syllable = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 4.2 + Math.sin(t * 1.3) * 2.2);
      const word = Math.exp(-(now - lastWord) / 140) * 0.4;
      return Math.min(1, 0.24 + 0.36 * syllable * syllable + word);
    },
    stop() {
      synth.cancel();
      end('stopped');
    },
  };
}

function playUrl(url, { onStart, onEnd }) {
  const audio = new Audio(url);
  audio.crossOrigin = 'anonymous';
  let analyser = null;
  let stopped = false;
  const ctx = audioContext();
  if (ctx) {
    try {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      const src = ctx.createMediaElementSource(audio);
      src.connect(analyser);
      analyser.connect(ctx.destination);
    } catch {
      analyser = null;
    }
  }
  const end = (reason) => {
    if (stopped) return;
    stopped = true;
    onEnd?.(reason);
  };
  audio.onplaying = () => onStart?.();
  audio.onended = () => end('done');
  audio.onerror = () => end('error');
  audio.play().catch(() => end('error'));
  return {
    level: () => (analyser && !audio.paused ? meter(analyser) : 0),
    stop() {
      audio.pause();
      end('stopped');
    },
  };
}

export function createSpeaker() {
  let current = null;

  return {
    get speaking() { return Boolean(current); },

    level: () => current?.level() ?? 0,

    /** Play a reply. Stops whatever was playing. */
    play({ text, url }, { onStart, onEnd } = {}) {
      this.stop();
      const handle = { level: () => 0, stop() {} };
      current = handle;
      const done = (reason) => {
        if (current === handle) current = null;
        onEnd?.(reason);
      };
      const player = url ? playUrl(url, { onStart, onEnd: done }) : synth ? speakText(text, { onStart, onEnd: done }) : null;
      if (!player) {
        current = null;
        return onEnd?.('unsupported');
      }
      // A player can finish synchronously (nothing to say); only keep it if it's live.
      if (current === handle) Object.assign(handle, player);
    },

    stop() {
      const c = current;
      current = null;
      c?.stop();
    },
  };
}

// Some browsers load voices lazily; ask early so the first reply has one.
synth?.getVoices();
synth?.addEventListener?.('voiceschanged', () => synth.getVoices());
