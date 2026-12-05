// Interactive media inside replies.
//
//   photoStack  A pile of photos. Flick the top one away to see the next,
//               tap it to open the viewer. The pile fans out on hover.
//   carousel    Project and event cards on a shallow 3D arc. Drag, flick,
//               scroll sideways or use the arrows; a flick's momentum picks
//               the card it lands on.
//
// Everything moves on springs that start from where things are, so any
// motion can be grabbed and redirected halfway.

import { Spring, clamp } from '../lib/spring.js';

// Apple's momentum projection: how far a flick at v px/s travels before resting.
const project = (v, rate = 0.998) => (v / 1000) * rate / (1 - rate);

// Past an edge, follow less and less instead of stopping dead.
const rubberband = (over, size, c = 0.55) => (over * size * c) / (size + c * Math.abs(over));

const PATHS = {
  prev: '<path d="M14.5 6.5 9 12l5.5 5.5"/>',
  next: '<path d="m9.5 6.5 5.5 5.5-5.5 5.5"/>',
  expand: '<path d="M14 5h5v5M10 19H5v-5M19 5l-5.5 5.5M5 19l5.5-5.5"/>',
};

function el(tag, cls) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  return node;
}

function iconButton(cls, label, path, onClick) {
  const b = el('button', cls);
  b.type = 'button';
  b.setAttribute('aria-label', label);
  b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  b.addEventListener('click', onClick);
  return b;
}

/** Release velocity from the last ~90ms of pointer samples. */
function velocityTracker() {
  let samples = [];
  return {
    reset(x, t) { samples = [{ x, t }]; },
    add(x, t) {
      samples.push({ x, t });
      while (samples.length > 2 && t - samples[0].t > 90) samples.shift();
    },
    get() {
      if (samples.length < 2) return 0;
      const a = samples[0];
      const b = samples.at(-1);
      const dt = (b.t - a.t) / 1000;
      return dt > 0.004 ? (b.x - a.x) / dt : 0;
    },
  };
}

// ---------------------------------------------------------------- photo stack

// A small fixed tilt per photo, so the pile looks handled rather than computed.
const TILT = [0, 1.4, -1.1, 1.8, -1.6, 0.7, -0.5];

/** Where the photo at a given depth rests. spread is 0 at rest, 1 when fanned. */
function slot(depth, spread) {
  if (depth === 0) return { x: 0, y: 0, r: 0, s: 1 };
  const side = depth % 2 ? 1 : -1;
  const d = Math.min(depth, 3);
  return {
    x: side * (10 + 20 * spread) * d ** 0.6,
    y: -5 * d - 5 * spread,
    r: side * (3 + 3.5 * spread) * d ** 0.7,
    s: 1 - 0.045 * d,
  };
}

function stackCard(node) {
  const card = { node, watch: null };
  const apply = () => {
    node.style.transform = `translate3d(${card.x.value.toFixed(2)}px, ${card.y.value.toFixed(2)}px, 0) rotate(${card.r.value.toFixed(3)}deg) scale(${card.s.value.toFixed(4)})`;
    card.watch?.(card);
  };
  card.apply = apply;
  card.x = new Spring({ precision: 0.05, onUpdate: apply });
  card.y = new Spring({ precision: 0.05, onUpdate: apply });
  card.r = new Spring({ precision: 0.01, onUpdate: apply });
  card.s = new Spring({ value: 1, precision: 0.0005, onUpdate: apply });
  card.to = (t, { damping = 0.84, response = 0.46, vx, instant = false } = {}) => {
    card.x.to(t.x, { damping, response, velocity: vx, instant });
    card.y.to(t.y, { damping, response, instant });
    card.r.to(t.r, { damping, response, velocity: vx === undefined ? undefined : vx * 0.05, instant });
    card.s.to(t.s, { damping, response, instant });
  };
  card.halt = () => { card.x.halt(); card.y.halt(); card.r.halt(); card.s.halt(); };
  return card;
}

/**
 * photos: [{src, w, h, alt, caption}], imgs: matching <img> elements.
 * onOpen(index, {onIndex}) opens the viewer; onIndex keeps the pile in step
 * with it, so closing the viewer lands on the top photo.
 */
export function photoStack({ photos, imgs, title, onOpen }) {
  const n = photos.length;
  const fig = el('figure', 'stack');
  fig.dataset.count = n > 1 ? 'many' : '1';
  if (n === 1 && photos[0].w && photos[0].h) fig.style.setProperty('--ar', String(photos[0].w / photos[0].h));

  const frame = el('div', 'stack__frame');
  const deck = el('div', 'stack__deck');
  deck.tabIndex = 0;
  deck.setAttribute('role', 'button');
  const cards = imgs.map((img) => {
    const node = el('div', 'stack__card');
    img.draggable = false;
    node.append(img);
    deck.append(node);
    return stackCard(node);
  });
  frame.append(deck);

  const caption = el('figcaption', 'stack__caption');
  const count = el('span', 'stack__count');
  let order = cards.map((_, i) => i);
  let spread = 0;

  const open = () => onOpen(order[0], { onIndex: (i) => show(i) });

  if (n > 1) {
    const bar = el('div', 'stack__bar glass');
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Photos');
    bar.append(
      iconButton('stack__btn', 'Previous photo', PATHS.prev, () => back()),
      count,
      iconButton('stack__btn', 'Next photo', PATHS.next, () => forward(-1)),
      iconButton('stack__btn', 'View full screen', PATHS.expand, open),
    );
    frame.append(bar);
  }
  fig.append(frame, caption);

  function update() {
    const i = order[0];
    const item = photos[i];
    count.textContent = `${i + 1} of ${n}`;
    caption.textContent = item.caption || title || '';
    deck.setAttribute('aria-label', n > 1
      ? `Open photo ${i + 1} of ${n}: ${item.alt ?? ''}. Arrow keys flip through the photos.`
      : `Open photo: ${item.alt ?? ''}`);
  }

  function layout({ instant = false, except = null } = {}) {
    order.forEach((ci, depth) => {
      const card = cards[ci];
      card.node.style.zIndex = String(n - depth);
      card.node.dataset.depth = String(Math.min(depth, 3));
      if (card === except) return;
      card.watch = null;
      const t = slot(depth, spread);
      if (depth) t.r += TILT[ci % TILT.length];
      card.to(t, { instant });
    });
    update();
  }

  /** Send the top photo to the back: it swings out past the edge, then tucks in behind. */
  function forward(dir, velocity) {
    if (n < 2) return;
    const top = cards[order[0]];
    order.push(order.shift());
    layout({ except: top });
    const width = deck.clientWidth || 300;
    top.node.style.zIndex = String(n + 1);
    top.watch = (card) => {
      if (Math.abs(card.x.value) < width * 0.6) return;
      card.watch = null;
      card.node.style.zIndex = '0';
      const t = slot(n - 1, spread);
      t.r += TILT[order.at(-1) % TILT.length];
      card.to(t, { damping: 0.86, response: 0.5 });
    };
    top.to({ x: dir * width, y: -12, r: dir * 14, s: 0.98 }, { damping: 1, response: 0.34, vx: velocity ?? dir * 1100 });
  }

  /** Bring the back photo to the top: it slides out from behind, then over the pile. */
  function back() {
    if (n < 2) return;
    const card = cards[order.at(-1)];
    order.unshift(order.pop());
    layout({ except: card });
    const width = deck.clientWidth || 300;
    card.node.style.zIndex = '0';
    card.watch = (c) => {
      if (c.x.value > -width * 0.55) return;
      c.watch = null;
      c.node.style.zIndex = String(n + 1);
      c.to(slot(0, spread), { damping: 0.84, response: 0.44 });
    };
    card.to({ x: -width * 0.72, y: -10, r: -12, s: 0.98 }, { damping: 1, response: 0.3 });
  }

  /** Put photo i on top without animating (the viewer covers the pile). */
  function show(i) {
    if (order[0] === i) return;
    while (order[0] !== i) order.push(order.shift());
    for (const c of cards) c.watch = null;
    layout({ instant: true });
  }

  // Drag the top photo. It follows the finger 1:1 from where it was grabbed.
  const vel = velocityTracker();
  let drag = null;
  let swallowClick = false;

  deck.addEventListener('pointerdown', (e) => {
    swallowClick = false;
    if (n < 2 || e.button !== 0) return;
    drag = { top: cards[order[0]], x0: e.clientX, y0: e.clientY, active: false };
    vel.reset(e.clientX, e.timeStamp);
  });

  deck.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      drag.active = true;
      drag.top.halt();
      drag.top.watch = null;
      drag.base = drag.top.x.value;
      drag.x0 = e.clientX;
      deck.setPointerCapture(e.pointerId);
      fig.dataset.dragging = '';
    }
    vel.add(e.clientX, e.timeStamp);
    const x = drag.base + e.clientX - drag.x0;
    const { top } = drag;
    top.x.value = x;
    top.r.value = x * 0.05;
    top.y.value = -Math.abs(x) * 0.03;
    top.s.value = 1;
    top.apply();
  });

  const release = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.active) return;
    delete fig.dataset.dragging;
    swallowClick = true;
    const v = vel.get();
    const x = d.top.x.value;
    const landing = x + project(v, 0.995);
    if (Math.abs(landing) > deck.clientWidth * 0.42) forward(Math.sign(landing), v);
    else d.top.to(slot(0, spread), { damping: 0.78, response: 0.4, vx: v });
  };
  deck.addEventListener('pointerup', release);
  deck.addEventListener('pointercancel', release);

  deck.addEventListener('click', () => {
    if (swallowClick) { swallowClick = false; return; }
    open();
  });

  deck.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); forward(-1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
  });

  // The pile fans out under the mouse, hinting that it can be flipped through.
  const fan = (to) => {
    if (n < 2 || spread === to) return;
    spread = to;
    layout({ except: drag?.top });
  };
  deck.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') fan(1); });
  deck.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') fan(0); });

  layout({ instant: true });
  return fig;
}

// ---------------------------------------------------------------- card carousel

/** cardEls: rendered cards. Returns the carousel, or the lone card. */
export function carousel(cardEls, { label = 'Cards' } = {}) {
  const n = cardEls.length;
  if (n < 2) return cardEls[0] ?? null;

  const root = el('div', 'carousel');
  root.setAttribute('role', 'region');
  root.setAttribute('aria-roledescription', 'carousel');
  root.setAttribute('aria-label', label);

  const track = el('div', 'carousel__track');
  cardEls.forEach((card, i) => {
    const name = card.querySelector('.card__title')?.textContent ?? '';
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'slide');
    card.setAttribute('aria-label', `${name}, ${i + 1} of ${n}`);
    card.append(el('span', 'card__shade'));
    track.append(card);
  });

  const count = el('span', 'carousel__count');
  count.setAttribute('aria-live', 'polite');
  const prev = iconButton('carousel__btn', 'Previous', PATHS.prev, () => go(index - 1));
  const next = iconButton('carousel__btn', 'Next', PATHS.next, () => go(index + 1));
  const bar = el('div', 'carousel__bar glass');
  bar.append(prev, count, next);
  root.append(track, bar);

  let index = 0;
  let step = 250;
  const pos = new Spring({ value: 0, damping: 0.86, response: 0.42, precision: 0.0005, onUpdate: apply });

  function measure() {
    const w = cardEls[0].offsetWidth;
    if (w) step = w * 0.8;
  }

  // Each card's place on the arc comes from its distance to the current position.
  function apply() {
    const p = pos.value;
    cardEls.forEach((card, i) => {
      const o = i - p;
      const a = Math.abs(o);
      const x = a <= 1 ? o * step : Math.sign(o) * (step + (a - 1) * step * 0.3);
      const turn = clamp(o, -1, 1) * 30;
      const z = -Math.min(a, 2.2) * 110;
      const s = 1 - Math.min(a, 2) * 0.05;
      card.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg) scale(${s.toFixed(4)})`;
      card.style.zIndex = String(100 - Math.round(a * 10));
      card.style.setProperty('--dim', (Math.min(a, 1.4) * 0.4).toFixed(3));
      card.style.opacity = String(clamp(3 - a));
      card.style.visibility = a > 3 ? 'hidden' : '';
    });
  }

  function update() {
    count.textContent = `${index + 1} of ${n}`;
    prev.disabled = index === 0;
    next.disabled = index === n - 1;
    cardEls.forEach((card, i) => card.toggleAttribute('data-current', i === index));
  }

  function go(i, velocity) {
    index = clamp(Math.round(i), 0, n - 1);
    pos.to(index, { velocity, damping: 0.86, response: 0.42 });
    update();
  }

  // Drag and flick, 1:1 with the pointer once the gesture is clearly sideways.
  const vel = velocityTracker();
  let drag = null;
  let swallowClick = false;

  const limit = (p) => (p < 0 ? -rubberband(-p, 0.7) : p > n - 1 ? n - 1 + rubberband(p - (n - 1), 0.7) : p);

  track.addEventListener('pointerdown', (e) => {
    swallowClick = false;
    if (e.button !== 0) return;
    drag = { x0: e.clientX, y0: e.clientY, active: false };
    vel.reset(e.clientX, e.timeStamp);
  });

  track.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x0;
    const dy = e.clientY - drag.y0;
    if (!drag.active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }
      drag.active = true;
      pos.halt();
      drag.p0 = pos.value;
      drag.x0 = e.clientX;
      track.setPointerCapture(e.pointerId);
      root.dataset.dragging = '';
    }
    vel.add(e.clientX, e.timeStamp);
    pos.value = limit(drag.p0 - (e.clientX - drag.x0) / step);
    apply();
  });

  const release = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.active) return;
    delete root.dataset.dragging;
    swallowClick = true;
    const v = vel.get();
    const landing = pos.value - project(v, 0.99) / step;
    go(landing, -v / step);
  };
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);

  // A drag never clicks; a tap on a side card brings it forward instead of following it.
  track.addEventListener('click', (e) => {
    if (swallowClick) {
      swallowClick = false;
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    const i = cardEls.indexOf(e.target.closest('.card'));
    if (i >= 0 && i !== index) {
      e.preventDefault();
      e.stopPropagation();
      go(i);
    }
  }, true);

  // Trackpads scroll it sideways; it settles on the nearest card.
  let settle = 0;
  track.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    pos.halt();
    pos.value = clamp(pos.value + e.deltaX / step, -0.35, n - 0.65);
    apply();
    clearTimeout(settle);
    settle = setTimeout(() => go(pos.value), 110);
  }, { passive: false });

  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
  });

  // Tabbing into a side card's link brings that card forward.
  track.addEventListener('focusin', (e) => {
    const i = cardEls.indexOf(e.target.closest('.card'));
    if (i >= 0 && i !== index) go(i);
  });

  // The arc spans the whole scrolling area, not just the text column, so
  // side cards show on wide screens. Sized from the scroller's real width
  // (CSS viewport and container units both count its scrollbar).
  let host = null;
  const ro = new ResizeObserver(() => { fit(); measure(); apply(); });
  function fit() {
    if (!host) {
      host = root.closest('[data-scroll]');
      if (host) ro.observe(host);
    }
    if (!host || !root.parentElement) return;
    const offset = host.getBoundingClientRect().left + host.clientLeft - root.parentElement.getBoundingClientRect().left;
    root.style.marginLeft = `${offset.toFixed(1)}px`;
    root.style.width = `${host.clientWidth}px`;
  }
  ro.observe(track);
  update();
  apply();
  return root;
}
