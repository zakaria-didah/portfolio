// Boot and routing. Three routes share one page:
//   #/         entry, pick a mode (skipped on return visits)
//   #/ai       AI mode
//   #/classic  Classic mode (placeholder for now)

import { createOrb } from './orb/orb.js';
import { createEntry } from './views/entry.js';
import { createChat } from './views/ai.js';
import { createSwitch } from './switch.js';
import { reducedMotion } from './lib/spring.js';
import { trackSheen } from './lib/glass.js';

const MODE_KEY = 'zd:mode';
const ROUTES = ['entry', 'ai', 'classic'];
const TITLES = {
  entry: 'Zakaria Didah',
  ai: 'Talk to Zakaria',
  classic: 'Zakaria Didah, portfolio',
};
const THEME = { entry: '#04050b', ai: '#04050b', classic: '#f3f5f9' };

const root = document.documentElement;
const views = Object.fromEntries(ROUTES.map((r) => [r, document.querySelector(`[data-view="${r}"]`)]));
const themeMeta = document.querySelector('meta[name="theme-color"]');
const miniSlot = document.querySelector('[data-orb-slot="mini"]');

const orb = createOrb(document.getElementById('orb'));
const entry = createEntry(views.entry, { orb });
const chat = createChat(views.ai, { orb });
const modeSwitch = createSwitch(document.querySelector('.switch'));

trackSheen();

let route = null;
let holdTimer = 0;

orb.onActivate = (slot) => {
  if (route === 'ai') chat.orbTap();
  else location.hash = '#/ai';
};

function parse() {
  const name = location.hash.replace(/^#\/?/, '');
  return ROUTES.includes(name) && name !== 'entry' ? name : 'entry';
}

function go(next) {
  const prev = route;
  if (next === prev) return;
  route = next;

  root.dataset.route = next;
  document.title = TITLES[next];
  themeMeta.content = THEME[next];
  if (next !== 'entry') {
    try { localStorage.setItem(MODE_KEY, next); } catch { /* storage off */ }
  }

  // Leave
  clearTimeout(holdTimer);
  if (prev === 'ai') chat.leave();
  if (prev === 'entry') {
    // The chosen side keeps opening while the next mode fades in over it.
    const hold = entry.leave(next);
    views.entry.dataset.state = 'holding';
    holdTimer = setTimeout(() => { if (route !== 'entry') views.entry.dataset.state = ''; }, hold);
  } else if (prev) {
    views[prev].dataset.state = '';
  }

  // Enter
  for (const name of ROUTES) views[name].inert = name !== next;
  const target = views[next];
  target.style.setProperty('--enter-delay', prev === 'entry' && !reducedMotion.matches ? '0.22s' : '0s');
  target.dataset.state = 'active';

  if (next === 'entry') entry.enter(prev);
  if (next === 'ai') chat.enter(prev);
  if (next === 'classic') {
    orb.dock(miniSlot);
    orb.setMode('idle');
    orb.setLabel('Switch to AI mode', false);
  }
  if (next !== 'entry') modeSwitch.set(next, { instant: prev === 'entry' || !prev });

  // Move focus to the new view's heading so keyboard and screen reader users land in it.
  if (prev) target.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });
}

addEventListener('hashchange', () => go(parse()));

// Return visitors go straight to the mode they used last time.
let stored = null;
try { stored = localStorage.getItem(MODE_KEY); } catch { /* storage off */ }
if (!location.hash && (stored === 'ai' || stored === 'classic')) {
  history.replaceState(null, '', `#/${stored}`);
}
go(parse());
