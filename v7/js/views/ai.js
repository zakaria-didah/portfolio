// AI mode: one continuous conversation per visit. No threads, no history
// list. It survives a reload (sessionStorage) and is gone when the tab closes.

import { streamReply, transcribe, VoiceUnavailable } from '../api/client.js';
import { starters } from '../data/persona.js';
import { createComposer } from '../chat/composer.js';
import { userMessage, assistantMessage, h } from '../chat/render.js';
import { createLightbox } from '../chat/lightbox.js';
import { listen, voiceInput } from '../voice/listen.js';
import { createSpeaker, canSpeak } from '../voice/speak.js';
import { tick, reducedMotion } from '../lib/spring.js';

const STORE = 'zd:chat';
const VOICE_PREF = 'zd:voice-replies';
const DEFAULT_NOTE = 'An AI speaking for me, built from my résumé and notes. It can get things wrong.';

export function createChat(view, { orb }) {
  const scroller = view.querySelector('[data-scroll]');
  const thread = view.querySelector('[data-thread]');
  const chips = view.querySelector('[data-chips]');
  const bottom = view.querySelector('[data-bottom]');
  const notice = view.querySelector('[data-notice]');
  const ambient = view.querySelector('.ai__ambient');
  const heroSlot = view.querySelector('[data-orb-slot="hero"]');
  const dockSlot = document.querySelector('[data-orb-slot="dock"]');
  const restartBtn = document.querySelector('[data-action="restart"]');
  const voiceBtn = document.querySelector('[data-action="voice-replies"]');
  const lightbox = createLightbox(document.querySelector('[data-lightbox]'));
  const speaker = createSpeaker();

  let messages = [];
  let streaming = null;
  let listening = null;
  let playing = null; // the Listen button of the reply being spoken
  let active = false;
  let noteTimer = 0;
  let voiceReplies = localStorage.getItem(VOICE_PREF) !== 'off';

  const composer = createComposer(view.querySelector('[data-composer]'), {
    onSubmit: (text) => send(text, 'text'),
    onMic: () => (listening ? listening.stop() : startVoice()),
    onCancelVoice: () => cancelVoice(),
    onStop: () => streaming?.abort(),
  });
  composer.setLevelSource(() => listening?.level() ?? 0);

  // ------------------------------------------------------------ orb + room light

  const level = () => (listening ? listening.level() : speaker.level());

  function syncOrb() {
    const mode = listening ? 'listening' : speaker.speaking ? 'speaking' : streaming ? 'thinking' : 'idle';
    orb.setMode(mode);
    orb.setLabel({
      listening: 'Stop listening and send',
      speaking: 'Stop speaking',
    }[mode] ?? 'Ask by voice');
  }

  orb.subscribe(({ x, y, size, level: lv }) => {
    if (!active) return;
    const scale = (size / 260) * (1 + lv * 0.4);
    ambient.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale.toFixed(3)})`;
    ambient.style.opacity = ((0.5 + lv * 0.5) * (size > 80 ? 1 : 0.55)).toFixed(3);
  });

  // ------------------------------------------------------------ layout helpers

  new ResizeObserver(() => {
    scroller.style.setProperty('--bottom-h', `${bottom.offsetHeight + 12}px`);
    follow();
  }).observe(bottom);

  const toEnd = () => scroller.scrollTo({ top: scroller.scrollHeight });

  // While a reply streams, keep it in view, but never scroll the question
  // that started it off the top. Scrolling by hand hands control back.
  let anchor = null;
  for (const type of ['wheel', 'touchmove', 'keydown']) {
    scroller.addEventListener(type, () => { anchor = null; }, { passive: true });
  }
  function follow(smooth = false) {
    if (!anchor) return;
    const top = anchor.offsetTop - parseFloat(getComputedStyle(scroller).paddingTop) - 12;
    const end = scroller.scrollHeight - scroller.clientHeight;
    const next = Math.max(scroller.scrollTop, Math.min(end, top));
    if (next === scroller.scrollTop) return;
    scroller.scrollTo({ top: next, behavior: smooth && !reducedMotion.matches ? 'smooth' : 'auto' });
  }

  function setChips(list) {
    chips.replaceChildren(...list.map((text, i) =>
      h('button', { class: 'chip', type: 'button', style: { '--i': String(i) }, onclick: () => send(text, 'text') }, text)));
  }

  function note(text, alert = false) {
    clearTimeout(noteTimer);
    notice.textContent = text ?? DEFAULT_NOTE;
    notice.toggleAttribute('data-tone', alert);
    if (alert) notice.dataset.tone = 'alert';
    if (text) noteTimer = setTimeout(() => note(null), 9000);
  }

  function activate() {
    if (view.dataset.chat === 'active') return;
    setChat('active');
    restartBtn.hidden = false;
    if (active) orb.dock(dockSlot);
  }

  // Mirrored on <html> so the shared top bar can react to it.
  function setChat(state) {
    view.dataset.chat = state;
    document.documentElement.dataset.chat = state;
  }

  const persist = () => {
    try { sessionStorage.setItem(STORE, JSON.stringify(messages)); } catch { /* private mode */ }
  };

  const openPhoto = (items, index, thumbs) => lightbox.open(items, index, thumbs);

  // ------------------------------------------------------------ conversation

  function send(text, via) {
    text = text.trim();
    if (!text) return;
    streaming?.abort();
    stopSpeaking();
    activate();
    const msg = { role: 'user', text, via };
    messages.push(msg);
    persist();
    const el = userMessage(msg);
    thread.append(el);
    setChips([]);
    anchor = el;
    requestAnimationFrame(() => follow(true));
    reply(via);
  }

  async function reply(via) {
    const ctrl = new AbortController();
    streaming = ctrl;
    composer.setBusy(true);
    syncOrb();

    const out = { role: 'assistant', text: '', blocks: [], suggestions: [] };
    const ui = assistantMessage({ onPhoto: openPhoto });
    thread.append(ui.el);
    let failed = false;

    try {
      for await (const ev of streamReply(messages, { signal: ctrl.signal })) {
        if (ev.type === 'status') ui.status(ev.text);
        else if (ev.type === 'text') { out.text += ev.delta; ui.text(ev.delta); }
        else if (ev.type === 'block') { out.blocks.push(ev.block); ui.block(ev.block); }
        else if (ev.type === 'audio') out.audio = ev.url;
        else if (ev.type === 'suggestions') out.suggestions = ev.items ?? [];
        else if (ev.type === 'error') throw new Error(ev.message);
        follow();
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        failed = true;
        console.error('[chat]', err);
        ui.error('I couldn’t answer that just now.', () => {
          ui.el.remove();
          if (!streaming) reply(via);
        });
      }
    }

    ui.done();
    if (streaming === ctrl) streaming = null;
    composer.setBusy(Boolean(streaming));

    if (!failed && (out.text || out.blocks.length)) {
      messages.push(out);
      persist();
      const button = ui.actions();
      button.addEventListener('click', () => toggleSpeak(out, button));
      if (!ctrl.signal.aborted && via === 'voice' && voiceReplies && canSpeak && active) toggleSpeak(out, button);
    }
    if (!streaming) setChips(failed ? [] : out.suggestions);
    syncOrb();
    // The Listen row and new chips change the layout; settle once more.
    requestAnimationFrame(() => follow());
  }

  function restore() {
    try { messages = JSON.parse(sessionStorage.getItem(STORE) || '[]'); } catch { messages = []; }
    if (!Array.isArray(messages)) messages = [];
    for (const m of messages) {
      if (m.role === 'user') {
        thread.append(userMessage(m));
      } else {
        const ui = assistantMessage({ onPhoto: openPhoto });
        ui.text(m.text ?? '');
        for (const b of m.blocks ?? []) ui.block(b);
        ui.done();
        const button = ui.actions();
        button.addEventListener('click', () => toggleSpeak(m, button));
        thread.append(ui.el);
      }
    }
    const last = messages.at(-1);
    if (messages.length) {
      setChat('active');
      restartBtn.hidden = false;
      setChips(last?.role === 'assistant' ? last.suggestions ?? [] : []);
      requestAnimationFrame(() => toEnd());
    } else {
      setChat('empty');
      setChips(starters);
    }
  }

  function restart() {
    streaming?.abort();
    cancelVoice();
    stopSpeaking();
    messages = [];
    persist();
    thread.replaceChildren();
    setChat('empty');
    restartBtn.hidden = true;
    setChips(starters);
    note(null);
    scroller.scrollTop = 0;
    if (active) orb.dock(heroSlot);
    syncOrb();
  }

  // ------------------------------------------------------------ spoken replies

  let untickBars = null;

  function setPlaying(button) {
    if (playing && playing !== button) {
      playing.setAttribute('aria-pressed', 'false');
      playing.querySelector('.listen__label').textContent = 'Listen';
      playing.querySelectorAll('i').forEach((b) => b.style.removeProperty('--b'));
    }
    playing = button;
    if (button) {
      button.setAttribute('aria-pressed', 'true');
      button.querySelector('.listen__label').textContent = 'Stop';
      const bars = [...button.querySelectorAll('i')];
      untickBars ??= tick((dt, now) => {
        const lv = speaker.level();
        bars.forEach((b, i) => {
          const wobble = 0.55 + 0.45 * Math.sin(now / 90 + i * 1.7);
          b.style.setProperty('--b', (lv * wobble).toFixed(3));
        });
      });
    } else {
      untickBars?.();
      untickBars = null;
    }
  }

  function toggleSpeak(msg, button) {
    if (playing === button && speaker.speaking) return stopSpeaking();
    if (listening) cancelVoice();
    setPlaying(button);
    speaker.play({ text: msg.text, url: msg.audio }, {
      onStart: syncOrb,
      onEnd: (reason) => {
        if (playing === button) setPlaying(null);
        if (reason === 'error' || reason === 'unsupported') note('Your browser couldn’t play the spoken reply.', true);
        syncOrb();
      },
    });
    syncOrb();
  }

  function stopSpeaking() {
    speaker.stop();
    setPlaying(null);
    syncOrb();
  }

  voiceBtn.setAttribute('aria-pressed', String(voiceReplies));
  voiceBtn.addEventListener('click', () => {
    voiceReplies = !voiceReplies;
    voiceBtn.setAttribute('aria-pressed', String(voiceReplies));
    localStorage.setItem(VOICE_PREF, voiceReplies ? 'on' : 'off');
    if (!voiceReplies) stopSpeaking();
    note(voiceReplies ? 'Spoken replies on: when you ask by voice, I answer out loud.' : 'Spoken replies off.');
  });

  // ------------------------------------------------------------ voice input

  function endVoice() {
    listening = null;
    composer.setVoice('idle');
    syncOrb();
  }

  function startVoice() {
    if (listening) return;
    if (!voiceInput.available) {
      note(window.isSecureContext
        ? 'Voice input isn’t available in this browser. Type your question instead.'
        : 'Voice input needs a secure (https) connection. Type your question instead.', true);
      return;
    }
    stopSpeaking();
    note(null);
    composer.setVoice('listening');
    composer.setHeard('Listening', false);
    listening = listen({
      onInterim: (text) => composer.setHeard(text || 'Listening', Boolean(text)),
      onText: (text) => {
        endVoice();
        send(text, 'voice');
      },
      onAudio: async (blob) => {
        composer.setVoice('processing');
        composer.setHeard('Transcribing', false);
        try {
          const text = (await transcribe(blob)).trim();
          endVoice();
          if (text) send(text, 'voice');
          else note('I didn’t catch that. Tap the mic and try again, or type your question.', true);
        } catch (err) {
          endVoice();
          note(err instanceof VoiceUnavailable
            ? 'This browser can record but not transcribe yet. Use Chrome, Edge or Safari to talk, or type your question.'
            : 'I couldn’t transcribe that. Try again, or type your question.', true);
        }
      },
      onError: (err) => {
        endVoice();
        note(err.message, true);
      },
      onCancel: endVoice,
    });
    syncOrb();
  }

  function cancelVoice() {
    if (!listening) return;
    const session = listening;
    endVoice();
    session.cancel();
  }

  // ------------------------------------------------------------ wiring

  restartBtn.addEventListener('click', restart);
  restore();

  return {
    enter() {
      active = true;
      orb.setLevelSource(level);
      orb.dock(view.dataset.chat === 'active' ? dockSlot : heroSlot);
      syncOrb();
    },

    leave() {
      active = false;
      cancelVoice();
      stopSpeaking();
      orb.setLevelSource(null);
      ambient.style.opacity = '0';
    },

    /** The orb is the voice button in this mode. */
    orbTap() {
      if (listening) listening.stop();
      else if (speaker.speaking) stopSpeaking();
      else startVoice();
    },
  };
}
