// The text field, mic and send controls, plus the live waveform shown
// while the mic is open.

import { tick } from '../lib/spring.js';

const BARS = 23;

export function createComposer(form, { onSubmit, onMic, onCancelVoice, onStop }) {
  const input = form.querySelector('textarea');
  const send = form.querySelector('[data-send]');
  const mic = form.querySelector('[data-mic]');
  const cancel = form.querySelector('[data-cancel]');
  const wave = form.querySelector('.voice__wave');
  const heard = form.querySelector('[data-voice-text]');
  const ctx = wave.getContext('2d');

  let busy = false;
  let levelSource = () => 0;
  const history = new Float32Array(BARS);
  let untick = null;
  let sampleAt = 0;

  const sizesNatively = CSS.supports('field-sizing', 'content');
  const autosize = () => {
    if (sizesNatively) return;
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
  };
  const refresh = () => { send.disabled = !busy && !input.value.trim(); };

  input.addEventListener('input', () => { autosize(); refresh(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
      e.preventDefault();
      form.requestSubmit();
    }
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (busy && !text) return onStop();
    if (!text) return;
    input.value = '';
    autosize();
    refresh();
    onSubmit(text);
  });

  mic.addEventListener('click', () => onMic());
  cancel.addEventListener('click', () => onCancelVoice());

  function draw(dt, now) {
    if (now - sampleAt > 55) {
      sampleAt = now;
      history.copyWithin(0, 1);
      history[BARS - 1] = levelSource();
    }
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = wave.clientWidth;
    const hgt = wave.clientHeight;
    if (wave.width !== Math.round(w * dpr)) {
      wave.width = Math.round(w * dpr);
      wave.height = Math.round(hgt * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, hgt);
    ctx.fillStyle = form.dataset.voice === 'listening' ? '#1fcfc1' : '#9097aa';
    const step = w / BARS;
    for (let i = 0; i < BARS; i++) {
      const bh = Math.max(2, Math.min(hgt, history[i] * hgt * 1.1));
      ctx.beginPath();
      ctx.roundRect(i * step + (step - 2) / 2, (hgt - bh) / 2, 2, bh, 1);
      ctx.fill();
    }
  }

  return {
    setLevelSource(fn) { levelSource = fn; },

    setBusy(next) {
      busy = next;
      form.toggleAttribute('data-busy', next);
      send.setAttribute('aria-label', next ? 'Stop the answer' : 'Send');
      refresh();
    },

    /** idle | listening | processing */
    setVoice(state) {
      form.dataset.voice = state;
      mic.setAttribute('aria-label', state === 'listening' ? 'Stop and send' : 'Ask by voice');
      if (state === 'idle') {
        untick?.();
        untick = null;
        history.fill(0);
      } else if (!untick) {
        untick = tick(draw);
      }
    },

    setHeard(text, isSpeech) {
      // Keep the end of long transcripts visible.
      heard.textContent = text.length > 80 ? `…${text.slice(-79)}` : text;
      heard.toggleAttribute('data-heard', Boolean(isSpeech));
    },

    focus() { input.focus({ preventScroll: true }); },
  };
}
