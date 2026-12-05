// Entry screen: two sides, one seam. Hovering a side leans the seam toward
// it; choosing a side springs it open to fill the screen, which then becomes
// that mode. Coming back reverses the same path.

import { Spring, clamp, reducedMotion } from '../lib/spring.js';

const LEAN = 0.07;

export function createEntry(view, { orb }) {
  const split = view.querySelector('.split');
  const slot = view.querySelector('[data-orb-slot="entry"]');
  const sides = [...view.querySelectorAll('[data-side]')];

  let leaving = false;
  let introTimer = 0;

  const seam = new Spring({
    value: 0.5,
    damping: 1,
    response: 0.55,
    precision: 0.0005,
    onUpdate: (v) => split.style.setProperty('--split', clamp(v).toFixed(4)),
  });

  function lean(side) {
    if (leaving) return;
    const t = side === 'ai' ? 0.5 + LEAN : side === 'classic' ? 0.5 - LEAN : 0.5;
    seam.to(t, { damping: 1, response: 0.5 });
  }

  for (const side of sides) {
    const name = side.dataset.side;
    side.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lean(name); });
    side.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') lean(null); });
    side.addEventListener('focus', () => { if (side.matches(':focus-visible')) lean(name); });
    side.addEventListener('blur', () => lean(null));
  }

  return {
    /** prev: the route we came from, or null on first load. */
    enter(prev) {
      leaving = false;
      clearTimeout(introTimer);
      orb.dock(slot);
      orb.setMode('idle');
      orb.setLevelSource(null);
      orb.setLabel('Talk to me', false);

      if (prev === 'ai' || prev === 'classic') {
        // Come back the way we left: the full side shrinks to its half.
        seam.jump(prev === 'ai' ? 1 : 0);
        seam.to(0.5, { damping: 1, response: 0.6 });
        return;
      }

      // First visit: night first, then the glaze side slides in.
      if (reducedMotion.matches) {
        seam.jump(0.5);
        return;
      }
      view.dataset.intro = '';
      seam.jump(1);
      introTimer = setTimeout(() => {
        seam.to(0.5, { damping: 0.92, response: 0.9 });
        setTimeout(() => delete view.dataset.intro, 260);
      }, 520);
    },

    /** next: the route being opened. Returns how long to keep the entry on screen. */
    leave(next) {
      leaving = true;
      clearTimeout(introTimer);
      delete view.dataset.intro;
      seam.to(next === 'ai' ? 1 : 0, { damping: 1, response: 0.5 });
      return reducedMotion.matches ? 0 : 700;
    },
  };
}
