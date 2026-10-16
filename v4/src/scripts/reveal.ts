/**
 * Scroll reveal for [data-reveal]. Anything already on screen is marked visible
 * before .reveal-ready turns hiding on, so nothing above the fold ever blinks.
 */
const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));

if ('IntersectionObserver' in window && items.length) {
  const vh = window.innerHeight;
  for (const el of items) {
    const r = el.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) el.classList.add('is-in');
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.08 },
  );

  for (const el of items) if (!el.classList.contains('is-in')) io.observe(el);
  document.documentElement.classList.add('reveal-ready');
}
