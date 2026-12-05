// The one orb on the page. It lives in a fixed layer and flies between
// [data-orb-slot] placeholders, so it can move from the entry screen to the
// chat hero to the top bar as one continuous object.

import { Spring, tick, reducedMotion, lerp, clamp } from '../lib/spring.js';
import { createRenderer } from './renderer.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

// Each state has its own glaze. Colors ease between them.
const PALETTES = {
  idle: ['#2747ff', '#1fd3c6', '#7b5cff', '#ffb547'].map(hex),
  listening: ['#1e5bff', '#14e3d2', '#2f8bff', '#cffff8'].map(hex),
  thinking: ['#3a2bff', '#7b5cff', '#ff5e8e', '#1fd3c6'].map(hex),
  speaking: ['#7b5cff', '#ff5e8e', '#ffb547', '#ffe2b0'].map(hex),
};

const ENERGY = { idle: 0.12, listening: 0.45, thinking: 0.85, speaking: 0.5 };

export function createOrb(el) {
  const canvas = el.querySelector('canvas');
  const float = el.querySelector('.orb__float');
  const renderer = createRenderer(canvas);
  if (!renderer) el.dataset.fallback = '';

  let slot = null;
  let slotName = '';
  let from = null;
  let current = { x: 0, y: 0, size: 0 };
  let base = 0;

  let mode = 'idle';
  let levelSource = null;
  let level = 0;
  let energy = ENERGY.idle;
  let halo = 1;
  let flow = Math.random() * 100;
  let clock = 0;
  const palette = PALETTES.idle.map((c) => c.slice());
  const listeners = new Set();

  const travel = new Spring({ value: 1, damping: 0.84, response: 0.62 });
  const shown = new Spring({ value: 0, damping: 1, response: 0.5 });
  const press = new Spring({ value: 1, damping: 0.7, response: 0.3 });

  function rectOf(node) {
    const r = node.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, size: Math.min(r.width, r.height) };
  }

  function setBase(size) {
    base = size;
    el.style.width = `${size}px`;
    el.style.height = `${size}px`;
    renderer?.resize(size);
  }

  function frame(dt) {
    const reduce = reducedMotion.matches;
    clock += dt;

    // Audio level: quick attack, slower release, like a VU meter.
    const raw = clamp(levelSource ? levelSource() : 0);
    const rate = raw > level ? 28 : 7;
    level += (raw - level) * (1 - Math.exp(-dt * rate));

    const e = ENERGY[mode] ?? ENERGY.idle;
    energy += (e - energy) * (1 - Math.exp(-dt * 3));
    const glaze = PALETTES[mode] ?? PALETTES.idle;
    const mix = 1 - Math.exp(-dt * 2.6);
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 3; j++) palette[i][j] += (glaze[i][j] - palette[i][j]) * mix;
    }
    const wantHalo = document.documentElement.dataset.route === 'classic' ? 0.45 : 1;
    halo += (wantHalo - halo) * mix;

    flow += dt * (reduce ? level * 1.4 : 0.55 + energy * 1.3 + level * 1.4);

    // Position: blend from where it was to wherever the slot is now.
    if (slot) {
      const target = rectOf(slot);
      const p = travel.value;
      const f = from || target;
      current = {
        x: lerp(f.x, target.x, p),
        y: lerp(f.y, target.y, p),
        size: Math.max(0, lerp(f.size, target.size, p)),
      };
      const want = travel.resting ? current.size : Math.max(f.size, target.size);
      if (want > 0 && Math.abs(want - base) > 0.5) setBase(want);
    }

    const visible = shown.value > 0.001 && current.size > 0.5 && base > 0;
    el.toggleAttribute('data-hidden', !slot || shown.target === 0);
    if (!visible) {
      el.style.opacity = '0';
      return;
    }

    const size = current.size * (0.62 + 0.38 * shown.value) * press.value;
    el.style.opacity = String(clamp(shown.value));
    el.style.transform = `translate3d(${current.x - size / 2}px, ${current.y - size / 2}px, 0) scale(${size / base})`;

    // A gentle hover, only when the orb is big enough to read as floating.
    const bob = reduce ? 0 : Math.sin((clock * 2 * Math.PI) / 5.6) * clamp((current.size - 60) / 120) * current.size * 0.014;
    float.style.transform = bob ? `translate3d(0, ${bob}px, 0)` : '';

    const breath = reduce ? 0 : Math.sin((clock * 2 * Math.PI) / 4.8);
    if (renderer) {
      renderer.draw({ time: flow, level, energy, breath, halo, palette });
    } else {
      float.style.setProperty('--level', level.toFixed(3));
      float.style.setProperty('--spin', `${(flow * 40) % 360}deg`);
    }

    for (const fn of listeners) fn({ x: current.x, y: current.y, size: current.size, level, energy, mode });
  }

  tick(frame);

  el.addEventListener('pointerdown', () => press.to(0.93, { damping: 1, response: 0.16 }));
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    el.addEventListener(type, () => press.to(1, { damping: 0.6, response: 0.35 }));
  }
  el.addEventListener('click', () => api.onActivate?.(slotName));

  const api = {
    onActivate: null,

    /** Move to a slot element (or null to hide). Interrupts any move in flight. */
    dock(next, { instant = false } = {}) {
      if (next === slot) return;
      const hadSlot = Boolean(slot) && shown.target > 0 && current.size > 0;
      from = hadSlot ? { ...current } : null;
      slot = next;
      slotName = next?.dataset.orbSlot ?? '';
      if (!next) {
        shown.to(0, { response: 0.3 });
        return;
      }
      if (!from) {
        const r = rectOf(next);
        current = r;
        from = null;
        travel.jump(1);
        if (r.size > 0) setBase(r.size);
        if (instant) shown.jump(1);
        else shown.to(1, { damping: 0.78, response: 0.7 });
      } else {
        travel.value = 0;
        travel.velocity = 0;
        travel.to(1, { instant });
        shown.to(1);
      }
    },

    get slot() { return slotName; },

    setMode(next) {
      mode = PALETTES[next] ? next : 'idle';
      el.dataset.mode = mode;
      // The room light follows the orb (see .atmos in base.css).
      document.documentElement.dataset.mood = mode;
    },

    /** fn() returns a 0..1 level each frame, or pass null to go quiet. */
    setLevelSource(fn) {
      levelSource = fn;
    },

    setLabel(label, focusable = true) {
      el.setAttribute('aria-label', label);
      el.tabIndex = focusable ? 0 : -1;
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };

  return api;
}
