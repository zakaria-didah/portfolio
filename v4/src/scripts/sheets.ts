/**
 * Tracks which sheet (section) is under the reading line, 35% down the viewport.
 * The top bar and the status bar both subscribe.
 */
export interface SheetInfo {
  id: string;
  no: string;
  of: string;
  title: string;
  layer: string;
}

const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-sheet-no]'));
const listeners = new Set<(sheet: SheetInfo) => void>();

function info(el: HTMLElement): SheetInfo {
  return {
    id: el.id,
    no: el.dataset.sheetNo ?? '',
    of: String(sections.length).padStart(2, '0'),
    title: el.dataset.sheetTitle ?? '',
    layer: el.dataset.sheetLayer ?? '',
  };
}

let current: SheetInfo | null = sections[0] ? info(sections[0]) : null;

function set(el: HTMLElement) {
  if (current?.id === el.id) return;
  current = info(el);
  for (const cb of listeners) cb(current);
}

if (sections.length) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) set(entry.target as HTMLElement);
      }
    },
    { rootMargin: '-35% 0px -64% 0px' },
  );
  for (const s of sections) io.observe(s);
}

export function onSheetChange(cb: (sheet: SheetInfo) => void) {
  listeners.add(cb);
  if (current) cb(current);
}
