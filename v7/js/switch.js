// The AI / Classic switch in the top bar. Its thumb springs between options.

import { Spring } from './lib/spring.js';

export function createSwitch(nav) {
  const thumb = nav.querySelector('.switch__thumb');
  const options = [...nav.querySelectorAll('[data-mode]')];
  let mode = null;

  const apply = () => {
    thumb.style.transform = `translateX(${x.value}px)`;
    thumb.style.width = `${w.value}px`;
  };
  const x = new Spring({ damping: 0.86, response: 0.38, precision: 0.1, onUpdate: apply });
  const w = new Spring({ damping: 0.86, response: 0.38, precision: 0.1, onUpdate: apply });

  function place(instant) {
    const opt = options.find((o) => o.dataset.mode === mode);
    if (!opt) return;
    x.to(opt.offsetLeft, { instant });
    w.to(opt.offsetWidth, { instant });
  }

  // Fonts and viewport changes move the options; snap the thumb to them.
  document.fonts?.ready.then(() => place(true));
  addEventListener('resize', () => place(true));

  return {
    set(next, { instant = false } = {}) {
      const first = mode === null;
      mode = next;
      for (const o of options) {
        if (o.dataset.mode === next) o.setAttribute('aria-current', 'page');
        else o.removeAttribute('aria-current');
      }
      place(instant || first);
    },
  };
}
