// Full-screen photo viewer. The photo grows out of the thumbnail you
// tapped (cropped like the thumbnail, then uncropped) and returns to it on
// close. Swipe or use the arrow keys to move between photos.

import { Spring, lerp, reducedMotion } from '../lib/spring.js';

export function createLightbox(dialog) {
  const figure = dialog.querySelector('.lightbox__figure');
  const img = dialog.querySelector('.lightbox__img');
  const caption = dialog.querySelector('[data-caption]');
  const count = dialog.querySelector('[data-count]');

  let items = [];
  let thumbs = [];
  let index = 0;
  let final = null;
  let from = null;
  let closing = false;
  let hidden = null;
  let onIndex = null; // keeps the thumbnails in step, e.g. a photo stack

  const progress = new Spring({ damping: 0.88, response: 0.42, precision: 0.0005, onUpdate: apply });
  const drag = new Spring({ damping: 0.9, response: 0.3, precision: 0.1, onUpdate: apply });

  function layout() {
    const box = figure.getBoundingClientRect();
    const item = items[index];
    const ar = item.w && item.h ? item.w / item.h : 4 / 3;
    let w = box.width;
    let h = w / ar;
    if (h > box.height) {
      h = box.height;
      w = h * ar;
    }
    final = { x: box.left + (box.width - w) / 2, y: box.top + (box.height - h) / 2, w, h };
    Object.assign(img.style, {
      width: `${w}px`,
      height: `${h}px`,
      left: `${final.x - box.left}px`,
      top: `${final.y - box.top}px`,
    });
  }

  function thumbRect() {
    const t = thumbs[index];
    if (!t?.isConnected) return null;
    const r = t.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return null;
    return { x: r.left, y: r.top, w: r.width, h: r.height };
  }

  // Fallback origin: a slightly smaller copy of the final frame, faded.
  const shrunk = () => ({ x: final.x + final.w * 0.06, y: final.y + final.h * 0.06, w: final.w * 0.88, h: final.h * 0.88, fade: true });

  function apply() {
    if (!final) return;
    const p = progress.value;
    const f = from ?? final;
    // Visible window, in screen space
    const vw = lerp(f.w, final.w, p);
    const vh = lerp(f.h, final.h, p);
    const cx = lerp(f.x + f.w / 2, final.x + final.w / 2, p) + drag.value;
    const cy = lerp(f.y + f.h / 2, final.y + final.h / 2, p);
    // Scale so the image covers the window, like object-fit: cover
    const s = Math.max(vw / final.w, vh / final.h);
    const tx = cx - final.x - (final.w * s) / 2;
    const ty = cy - final.y - (final.h * s) / 2;
    const ix = Math.max(0, (final.w - vw / s) / 2);
    const iy = Math.max(0, (final.h - vh / s) / 2);
    img.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
    img.style.clipPath = ix || iy ? `inset(${iy}px ${ix}px round ${14 / s}px)` : '';
    img.style.opacity = f.fade ? String(Math.min(1, Math.max(0, p))) : '1';
  }

  function show(i) {
    index = (i + items.length) % items.length;
    const item = items[index];
    img.src = item.src;
    img.alt = item.alt ?? '';
    caption.textContent = item.caption ?? '';
    count.textContent = items.length > 1 ? `${index + 1} of ${items.length}` : '';
    onIndex?.(index);
    layout();
    apply();
  }

  function step(dir) {
    if (items.length < 2 || closing) return;
    show(index + dir);
    // Slide in from the side it came from.
    if (!reducedMotion.matches) {
      drag.jump(dir * 48);
      drag.to(0);
    }
  }

  function unhideThumb() {
    if (hidden) hidden.style.visibility = '';
    hidden = null;
  }

  function hideThumb() {
    unhideThumb();
    const t = thumbs[index];
    if (t?.isConnected) {
      t.style.visibility = 'hidden';
      hidden = t;
    }
  }

  function close() {
    if (!dialog.open || closing) return;
    closing = true;
    dialog.removeAttribute('data-open');
    hideThumb();
    from = thumbRect() ?? shrunk();
    drag.to(0);
    progress.onRest = () => {
      progress.onRest = null;
      closing = false;
      dialog.close();
      unhideThumb();
      img.removeAttribute('src');
    };
    progress.to(0, { damping: 1, response: 0.36 });
  }

  // Swipe between photos, tracking the finger 1:1.
  let start = null;
  let moved = 0;
  figure.addEventListener('pointerdown', (e) => {
    moved = 0;
    if (items.length < 2 || closing) return;
    figure.setPointerCapture(e.pointerId);
    drag.halt();
    start = { x: e.clientX, base: drag.value, t: e.timeStamp, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
    moved = 0;
  });
  figure.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dt = Math.max(1, e.timeStamp - start.lastT);
    start.v = (e.clientX - start.lastX) / dt * 1000;
    start.lastX = e.clientX;
    start.lastT = e.timeStamp;
    drag.value = start.base + e.clientX - start.x;
    moved = Math.max(moved, Math.abs(e.clientX - start.x));
    apply();
  });
  const release = () => {
    if (!start) return;
    // Project where the flick is heading before deciding.
    const projected = drag.value + (start.v / 1000) * 0.998 / (1 - 0.998);
    start = null;
    if (Math.abs(projected) > figure.clientWidth * 0.3) step(projected < 0 ? 1 : -1);
    else drag.to(0, { velocity: 0 });
  };
  figure.addEventListener('pointerup', release);
  figure.addEventListener('pointercancel', release);

  dialog.querySelector('[data-close]').addEventListener('click', close);
  dialog.querySelector('[data-prev]').addEventListener('click', () => step(-1));
  dialog.querySelector('[data-next]').addEventListener('click', () => step(1));
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  // A tap on the empty space around the photo closes the viewer.
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || (e.target === figure && moved < 6)) close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') step(1);
    else if (e.key === 'ArrowLeft') step(-1);
  });
  addEventListener('resize', () => { if (dialog.open) { layout(); apply(); } });

  return {
    open(list, i = 0, thumbEls = [], options = {}) {
      if (!list.length) return;
      items = list;
      thumbs = thumbEls;
      onIndex = options.onIndex ?? null;
      closing = false;
      dialog.toggleAttribute('data-single', list.length < 2);
      dialog.showModal();
      show(i);
      from = thumbRect() ?? shrunk();
      hideThumb();
      drag.jump(0);
      progress.jump(0);
      requestAnimationFrame(() => dialog.setAttribute('data-open', ''));
      progress.onRest = () => { progress.onRest = null; unhideThumb(); };
      progress.to(1, { damping: 0.86, response: 0.42 });
    },
    close,
  };
}
