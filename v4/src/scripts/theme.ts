export type Theme = 'light' | 'dark';

const root = document.documentElement;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set<(theme: Theme) => void>();
const chrome: Record<Theme, string> = { light: '#eeebe3', dark: '#0b1930' };

export function currentTheme(): Theme {
  const pinned = root.dataset.theme;
  if (pinned === 'light' || pinned === 'dark') return pinned;
  return systemDark.matches ? 'dark' : 'light';
}

function emit() {
  const theme = currentTheme();
  if (root.dataset.theme) {
    for (const meta of document.querySelectorAll('meta[name="theme-color"]')) {
      meta.setAttribute('content', chrome[theme]);
    }
  }
  for (const cb of listeners) cb(theme);
}

systemDark.addEventListener('change', () => {
  if (!root.dataset.theme) emit();
});

export function onThemeChange(cb: (theme: Theme) => void) {
  listeners.add(cb);
  cb(currentTheme());
}

/** Switch theme; with an origin point the new palette grows out of it as a circle. */
export function setTheme(next: Theme, origin?: { x: number; y: number }) {
  const apply = () => {
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {}
    emit();
  };

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!origin || reduce || typeof document.startViewTransition !== 'function') {
    apply();
    return;
  }

  const { x, y } = origin;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const transition = document.startViewTransition(apply);
  transition.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => {});
}

export function toggleTheme(origin?: { x: number; y: number }) {
  setTheme(currentTheme() === 'dark' ? 'light' : 'dark', origin);
}

/** Centre of an element, or the pointer position when the click came from a pointer. */
export function originOf(event: MouseEvent | KeyboardEvent, el: Element) {
  if (event instanceof MouseEvent && event.detail > 0) return { x: event.clientX, y: event.clientY };
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
