// Springs in Apple's terms: a damping ratio (1 = no overshoot) and a
// response in seconds (how quickly it gets there). They always start from
// the current value and velocity, so any motion can be interrupted.

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// One rAF loop for everything that moves.
const subscribers = new Set();
let frame = 0;
let last = 0;

function loop(now) {
  // Clamp the step: a background tab or a long frame must not explode a spring.
  const dt = last ? Math.min(Math.max((now - last) / 1000, 0), 1 / 20) : 1 / 60;
  last = now;
  for (const fn of [...subscribers]) fn(dt, now);
  if (subscribers.size) {
    frame = requestAnimationFrame(loop);
  } else {
    frame = 0;
    last = 0;
  }
}

/** Run fn(dt, now) every frame until the returned function is called. */
export function tick(fn) {
  subscribers.add(fn);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => subscribers.delete(fn);
}

const STEP = 1 / 240;

export class Spring {
  constructor({ value = 0, damping = 1, response = 0.4, precision = 0.001, onUpdate, onRest } = {}) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.damping = damping;
    this.response = response;
    this.precision = precision;
    this.onUpdate = onUpdate;
    this.onRest = onRest;
    this.untick = null;
  }

  get resting() {
    return !this.untick;
  }

  /** Spring toward target. Pass velocity to hand off a gesture's speed. */
  to(target, { damping = this.damping, response = this.response, velocity, instant = false } = {}) {
    this.target = target;
    this.damping = damping;
    this.response = response;
    if (velocity !== undefined) this.velocity = velocity;
    if (instant || reducedMotion.matches) return this.jump(target);
    if (!this.untick) this.untick = tick((dt) => this.step(dt));
    return this;
  }

  jump(value) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.halt();
    this.onUpdate?.(value);
    this.onRest?.(value);
    return this;
  }

  step(dt) {
    const k = (2 * Math.PI / this.response) ** 2;
    const c = (4 * Math.PI * this.damping) / this.response;
    let left = dt;
    while (left > 1e-6) {
      const h = Math.min(STEP, left);
      const a = -k * (this.value - this.target) - c * this.velocity;
      this.velocity += a * h;
      this.value += this.velocity * h;
      left -= h;
    }
    if (Math.abs(this.value - this.target) < this.precision && Math.abs(this.velocity) < this.precision * 10) {
      this.value = this.target;
      this.velocity = 0;
      this.onUpdate?.(this.value);
      this.halt();
      this.onRest?.(this.value);
      return;
    }
    this.onUpdate?.(this.value);
  }

  halt() {
    this.untick?.();
    this.untick = null;
  }
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
