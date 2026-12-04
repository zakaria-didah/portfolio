// Guilloche seals drawn from a SHA-256 hex digest: a visual fingerprint,
// in the spirit of SSH randomart. Pure module (no DOM), so the favicon
// script can run it in Node too.
//
// Every layer has the same S-fold rotational symmetry, so turning the seal
// by any multiple of 360/S degrees puts it back "in register".

const TAU = Math.PI * 2;

function sfc32(a, b, c, d) {
  return () => {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}

/** Deterministic random stream seeded by a 64-char hex digest. */
export function prng(hex) {
  const word = (i) => parseInt(hex.slice(i, i + 8), 16) ^ parseInt(hex.slice(i + 32, i + 40), 16);
  const next = sfc32(word(0), word(8), word(16), word(24));
  for (let i = 0; i < 12; i++) next();
  return next;
}

function spec(hex) {
  const r = prng(hex);
  const pick = (list) => list[Math.floor(r() * list.length)];
  const range = (lo, hi) => lo + (hi - lo) * r();
  const S = pick([6, 8, 9, 10, 12]);
  const q = S <= 8 ? S * pick([1, 2]) : S;
  return {
    S,
    angle: range(0, 360),
    layers: [
      { kind: 'lace', R: 0.93, A: range(0.02, 0.032), n: S * pick([6, 7, 8]), lines: 5, frame: [0.997, 0.872], spin: 1 },
      { kind: 'band', R: 0.715, A: range(0.07, 0.095), B: range(0.02, 0.04), n: S * pick([2, 3]), m: S, lines: 24, spin: -1 },
      { kind: 'band', R: 0.49, A: range(0.055, 0.08), B: range(0.015, 0.03), n: S * pick([1, 2]), m: S, lines: 18, spin: 1 },
      { kind: 'rosette', R: 0.34, q, d: range(0.55, 0.92), epi: r() < 0.5, copies: 12, spin: -1 },
    ],
  };
}

const fmt = (v) => (Math.round(v * 10) / 10).toString();

function polyline(points) {
  let d = '';
  for (let i = 0; i < points.length; i++) {
    const [x, y] = points[i];
    d += (i ? 'L' : 'M') + fmt(x * 1000) + ',' + fmt(y * 1000);
  }
  return d + 'Z';
}

function circle(radius) {
  const r = fmt(radius * 1000);
  return `M${r},0A${r},${r} 0 1 0 -${r},0A${r},${r} 0 1 0 ${r},0Z`;
}

// r(θ) = R + (A + B·sin(mθ)) · sin(nθ + φk): a family of phase-shifted
// sinusoids whose crossings weave the familiar banknote rope.
function band({ R, A, B = 0, n, m = 0, lines }, detail) {
  const count = Math.max(3, Math.round(lines * detail));
  const steps = Math.max(180, Math.round(n * 14 * Math.max(detail, 0.5)));
  let d = '';
  for (let k = 0; k < count; k++) {
    const phase = (TAU * k) / count;
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const t = (TAU * i) / steps;
      const rad = R + (A + B * Math.sin(m * t)) * Math.sin(n * t + phase);
      pts.push([rad * Math.cos(t), rad * Math.sin(t)]);
    }
    d += polyline(pts);
  }
  return d;
}

// Hypo/epitrochoid with q-fold symmetry, repeated across one sector.
function rosette({ R, q, d: ratio, epi, copies }, detail) {
  const count = Math.max(3, Math.round(copies * detail));
  const base = epi ? q + 1 : q - 1;
  const arm = base * ratio;
  const scale = R / (base + arm);
  const steps = Math.max(240, Math.round(q * 60 * Math.max(detail, 0.5)));
  let d = '';
  for (let j = 0; j < count; j++) {
    const rot = (TAU / q) * (j / count);
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    const pts = [];
    for (let i = 0; i < steps; i++) {
      const t = (TAU * i) / steps;
      const x = base * Math.cos(t) + (epi ? -arm : arm) * Math.cos(base * t);
      const y = base * Math.sin(t) - arm * Math.sin(base * t);
      pts.push([(x * cr - y * sr) * scale, (x * sr + y * cr) * scale]);
    }
    d += polyline(pts);
  }
  return d;
}

/**
 * Build the seal for a digest.
 * @param {string} hex 64-char SHA-256 digest
 * @param {{detail?: number}} options detail < 1 draws fewer lines (small seals)
 * @returns {{step: number, layers: {d: string, spin: number, gradient: number[]}[]}}
 */
export function buildSeal(hex, { detail = 1 } = {}) {
  const s = spec(hex);
  const layers = s.layers.map((layer, i) => {
    let d;
    if (layer.kind === 'rosette') d = rosette(layer, detail);
    else d = band(layer, detail);
    if (layer.frame) d += layer.frame.map(circle).join('');
    const a = ((s.angle + i * 55) * Math.PI) / 180;
    const gx = Math.cos(a) * 1000;
    const gy = Math.sin(a) * 1000;
    return { d, spin: layer.spin, gradient: [-gx, -gy, gx, gy].map(fmt) };
  });
  return { step: 360 / s.S, layers };
}
