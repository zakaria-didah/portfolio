// The specular sheen on glass follows the pointer. One delegated listener
// for the whole page: it only touches the surface under the mouse, once a
// frame. Inside a [data-sheen-host], the host's glass catches the light even
// when the pointer is beside it.

let pending = null;
let frame = 0;

function apply() {
  frame = 0;
  const e = pending;
  if (!e?.target?.closest) return;
  const host = e.target.closest('[data-sheen-host]');
  const el = host ? host.querySelector('.glass') : e.target.closest('.glass');
  if (!el) return;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${(e.clientX - r.left).toFixed(1)}px`);
  el.style.setProperty('--my', `${(e.clientY - r.top).toFixed(1)}px`);
}

export function trackSheen() {
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pending = e;
    frame ||= requestAnimationFrame(apply);
  }, { passive: true });
}
