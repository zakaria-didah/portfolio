import { buildSeal, prng } from './seal.js';

const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2;
const seals = [];

/* ---------- Seals ----------
   Each ring is stroked once into its own canvas, then turned with a CSS
   transform, so spinning never re-rasterizes thousands of curves. The
   iris gradient is not symmetric, so when a ring comes to rest on a
   register angle we repaint it with the gradient turned instead and
   reset the transform: same picture, pixel-sharp again. */

function drawSeal(host) {
  const { step, layers } = buildSeal(host.dataset.seal, { detail: Number(host.dataset.detail) || 1 });
  const rings = layers.map((layer, i) => {
    const el = document.createElement('canvas');
    el.className = 'seal__layer';
    el.style.setProperty('--i', i);
    host.append(el);
    return { el, spin: layer.spin, path: new Path2D(layer.d), gradient: layer.gradient.map(Number), baked: 0 };
  });

  const paint = () => {
    const size = host.clientWidth;
    if (!size) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    const style = getComputedStyle(host);
    const inkA = style.getPropertyValue('--iris-a').trim();
    const inkB = style.getPropertyValue('--iris-b').trim();
    const stroke = parseFloat(style.getPropertyValue('--stroke')) || 0.6;
    const scale = px / 2000;
    for (const ring of rings) {
      const { el } = ring;
      if (el.width !== px) { el.width = px; el.height = px; }
      const ctx = el.getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, px, px);
      ctx.setTransform(scale, 0, 0, scale, px / 2, px / 2);
      const a = (ring.baked * Math.PI) / 180;
      const [x1, y1, x2, y2] = ring.gradient;
      const rx = (x, y) => x * Math.cos(a) - y * Math.sin(a);
      const ry = (x, y) => x * Math.sin(a) + y * Math.cos(a);
      const g = ctx.createLinearGradient(rx(x1, y1), ry(x1, y1), rx(x2, y2), ry(x2, y2));
      g.addColorStop(0, inkA);
      g.addColorStop(1, inkB);
      ctx.strokeStyle = g;
      ctx.lineWidth = (stroke * dpr) / scale;
      ctx.lineJoin = 'round';
      ctx.stroke(ring.path);
    }
  };

  const seal = { host, step, rings, paint };
  seals.push(seal);
  new ResizeObserver(paint).observe(host);
  return seal;
}

const repaintSeals = () => seals.forEach((s) => s.paint());

/* ---------- Hero seal: drag, momentum, lock into register ----------
   The outer ring tracks the pointer 1:1 from where it was grabbed. Inner
   rings follow through critically damped springs with longer responses
   (and alternate directions), so a fast spin pulls them out of register.
   On release the spin coasts with the pointer's velocity, then a slightly
   underdamped spring clicks it onto the nearest angle where every ring
   lines up again. */

const DECAY = 0.997; // per ms, like scroll deceleration
// Spring response in seconds, outer ring to centre. 0 = glued to the pointer.
const FOLLOW = [0, 0.16, 0.27, 0.4];

function springStep(s, target, dt, response, damping) {
  const w = TAU / response;
  s.v += (-w * w * (s.x - target) - 2 * damping * w * s.v) * dt;
  s.x += s.v * dt;
}

// Apple's momentum projection: where a coast at this velocity comes to rest.
const project = (velocity) => ((velocity / 1000) * DECAY) / (1 - DECAY);

function initHeroSeal(host, seal) {
  const still = () => reducedMotion.matches;
  const master = { x: 0, v: 0 };
  const { rings } = seal;
  rings.forEach((ring, i) => {
    ring.response = FOLLOW[i] ?? 0.4;
    ring.x = still() ? 0 : (i % 2 ? 1 : -1) * (40 + i * 38);
    ring.v = 0;
  });
  let mode = still() ? 'rest' : 'intro';
  let target = 0;
  let drag = null;
  let draggedAt = -Infinity; // when the last real drag (not a tap) ended
  let pointerType = '';
  let clicked = false;
  let raf = 0;
  let last = 0;

  const apply = () => {
    for (const r of rings) r.el.style.transform = `rotate(${(r.x - r.baked).toFixed(3)}deg)`;
  };

  const startSnap = () => {
    mode = 'snap';
    clicked = false;
    target = Math.round((master.x + project(master.v)) / seal.step) * seal.step;
  };

  const settled = () =>
    Math.abs(master.v) < 0.05 &&
    (mode !== 'snap' || Math.abs(master.x - target) < 0.02) &&
    rings.every((r) => Math.abs(r.x - r.spin * master.x) < 0.02 && Math.abs(r.v) < 0.05);

  function frame(now) {
    // A frame's timestamp can predate the event that woke the loop; never step backwards.
    const dt = Math.min(Math.max((now - last) / 1000, 0), 1 / 30);
    last = Math.max(last, now);
    const steps = Math.ceil(dt * 240);
    const h = dt / steps;
    const intro = mode === 'intro';

    for (let i = 0; i < steps; i++) {
      if (mode === 'coast') {
        master.v *= Math.pow(DECAY, h * 1000);
        master.x += master.v * h;
        if (Math.abs(master.v) < 70) startSnap();
      } else if (mode === 'snap') {
        const before = master.x - target;
        springStep(master, target, h, 0.5, 0.7);
        if (!clicked && Math.sign(before) !== Math.sign(master.x - target)) {
          clicked = true;
          if (pointerType === 'touch') navigator.vibrate?.(6);
        }
      }
      for (const r of rings) {
        if (still() || (!r.response && !intro)) {
          r.x = r.spin * master.x;
          r.v = r.spin * master.v;
        } else {
          springStep(r, r.spin * master.x, h, intro ? (r.response || 0.1) * 3 : r.response, 1);
        }
      }
    }
    apply();

    if (mode !== 'drag' && settled()) {
      raf = 0;
      if (mode === 'snap') master.x = target;
      // Keep angles small; the seal looks identical at any multiple of 360°.
      master.x %= 360;
      for (const r of rings) { r.x = r.spin * master.x; r.v = 0; }
      master.v = 0;
      mode = 'rest';
      const turns = master.x / seal.step;
      if (Math.abs(turns - Math.round(turns)) < 1e-6) {
        for (const r of rings) r.baked = r.x;
        seal.paint();
      }
      apply();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  const wake = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const angleAt = (e) => Math.atan2(e.clientY - drag.cy, e.clientX - drag.cx) * (180 / Math.PI);

  host.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    try { host.setPointerCapture(e.pointerId); } catch {}
    const box = host.getBoundingClientRect();
    drag = {
      id: e.pointerId,
      cx: box.left + box.width / 2,
      cy: box.top + box.height / 2,
      radius: box.width / 2,
      sx: e.clientX,
      sy: e.clientY,
      moved: 0,
      history: [{ t: e.timeStamp, x: master.x }],
    };
    drag.angle = angleAt(e);
    pointerType = e.pointerType;
    mode = 'drag';
    master.v = 0; // grabbing a spinning seal stops it under the finger
    wake();
  });

  host.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy));
    const angle = angleAt(e);
    // Near the centre the angle is unstable, so ignore movement there.
    if (Math.hypot(e.clientX - drag.cx, e.clientY - drag.cy) > drag.radius * 0.12) {
      master.x += ((angle - drag.angle + 540) % 360) - 180;
    }
    drag.angle = angle;
    drag.history.push({ t: e.timeStamp, x: master.x });
    if (drag.history.length > 10) drag.history.shift();
    wake();
  });

  const release = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { history, moved } = drag;
    const end = history[history.length - 1];
    const start = history.find((p) => e.timeStamp - p.t < 100) ?? end;
    let velocity = end.t > start.t ? (end.x - start.x) / ((end.t - start.t) / 1000) : 0;
    if (e.timeStamp - end.t > 80) velocity = 0; // held still before letting go
    if (moved > 6) draggedAt = e.timeStamp;
    drag = null;
    if (still()) { mode = 'rest'; return; }
    master.v = Math.max(-2400, Math.min(2400, velocity));
    mode = 'coast';
    wake();
  };
  host.addEventListener('pointerup', release);
  host.addEventListener('pointercancel', release);

  // A tap, Enter or Space gives it a flick.
  host.addEventListener('click', (e) => {
    // The click that ends a drag is not a tap.
    if (e.timeStamp - draggedAt < 400) return;
    if (still()) return;
    master.v += master.v < 0 ? -720 : 720;
    mode = 'coast';
    wake();
  });

  apply();
  if (mode === 'intro') wake();
}

/* ---------- Theme: paper, or the page under a UV lamp ---------- */

function initTheme() {
  const button = document.querySelector('.uv');
  const dark = matchMedia('(prefers-color-scheme: dark)');
  const isUV = () => (root.dataset.theme ? root.dataset.theme === 'uv' : dark.matches);
  const sync = () => {
    const uv = isUV();
    button.setAttribute('aria-pressed', String(uv));
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.content = uv ? '#110C22' : '#E7ECE7';
    }
  };
  sync();
  dark.addEventListener('change', () => { sync(); repaintSeals(); });

  button.addEventListener('click', () => {
    const next = isUV() ? 'paper' : 'uv';
    const commit = () => {
      root.dataset.theme = next;
      sync();
      repaintSeals();
      try { localStorage.setItem('theme', next); } catch {}
    };
    if (!document.startViewTransition) { commit(); return; }

    const on = next === 'uv';
    root.classList.toggle('lamp-off', !on);
    const transition = document.startViewTransition(commit);
    transition.ready.then(() => {
      if (reducedMotion.matches) {
        root.animate({ opacity: [0, 1] }, { duration: 280, pseudoElement: '::view-transition-new(root)' });
        return;
      }
      // The lamp's light opens from the button and closes back into it.
      const box = button.getBoundingClientRect();
      const x = box.left + box.width / 2;
      const y = box.top + box.height / 2;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const path = [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`];
      root.animate(
        { clipPath: on ? path : path.reverse() },
        {
          duration: on ? 700 : 520,
          easing: on ? 'cubic-bezier(0.2, 0.7, 0.2, 1)' : 'cubic-bezier(0.7, 0, 0.8, 0.3)',
          pseudoElement: on ? '::view-transition-new(root)' : '::view-transition-old(root)',
        },
      );
    });
    transition.finished.finally(() => root.classList.remove('lamp-off'));
  });
}

/* ---------- Floating bar: material on scroll, current section ---------- */

function initBar() {
  const bar = document.querySelector('.bar');
  const onScroll = () => { bar.dataset.scrolled = String(scrollY > 8); };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const links = [...document.querySelectorAll('.bar__nav a')];
  const sections = ['top', ...links.map((a) => a.hash.slice(1))]
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        for (const a of links) {
          if (a.hash === `#${entry.target.id}`) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        }
      }
    },
    { rootMargin: '-40% 0px -55% 0px' },
  );
  sections.forEach((s) => observer.observe(s));
}

/* ---------- Security fibers in the paper ---------- */

function initFibers(seed) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('fibers');
  svg.setAttribute('aria-hidden', 'true');
  document.body.prepend(svg);
  const footer = document.querySelector('.footer');

  const draw = () => {
    const w = root.clientWidth;
    const h = Math.ceil(footer.getBoundingClientRect().bottom + scrollY);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.style.height = `${h}px`;
    const rand = prng(seed);
    const count = Math.round((w * h) / 48000);
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const len = 7 + rand() * 14;
      const a = rand() * TAU;
      const bend = (rand() - 0.5) * len * 0.9;
      const x2 = x + Math.cos(a) * len;
      const y2 = y + Math.sin(a) * len;
      const mx = (x + x2) / 2 - Math.sin(a) * bend;
      const my = (y + y2) / 2 + Math.cos(a) * bend;
      const tone = 1 + Math.floor(rand() * 3);
      out += `<path class="f${tone}" d="M${x.toFixed(1)} ${y.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`;
    }
    svg.innerHTML = out;
  };

  draw();
  let timer = 0;
  new ResizeObserver(() => {
    clearTimeout(timer);
    timer = setTimeout(draw, 150);
  }).observe(document.querySelector('main'));
}

/* ---------- Boot ---------- */

const hero = document.querySelector('.seal--hero');
for (const host of document.querySelectorAll('[data-seal]')) {
  const seal = drawSeal(host);
  if (host === hero) initHeroSeal(host, seal);
}
initTheme();
initBar();
initFibers(hero.dataset.seal);
// Lets :active press states show on iOS the moment a finger lands.
document.addEventListener('touchstart', () => {}, { passive: true });
