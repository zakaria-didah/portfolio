// Builds messages and their media blocks. Everything from the backend is
// treated as untrusted: text goes in as text, URLs are checked.

const ICONS = {
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4.5 7.5 12 13l7.5-5.5"/>',
  code: '<path d="M9 7.5 4.5 12 9 16.5M15 7.5l4.5 4.5-4.5 4.5"/>',
  person: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5a7 7 0 0 1 14 0"/>',
  doc: '<path d="M7 3.5h7l4 4v13H7z"/><path d="M14 3.5v4h4M10 12.5h5M10 16h5"/>',
  page: '<rect x="4.5" y="4.5" width="15" height="15" rx="2.5"/><path d="M8 9h8M8 12.5h8M8 16h5"/>',
  external: '<path d="M13.5 5.5h5v5M18.5 5.5 11 13M17 14v4a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 5 18V8.5A1.5 1.5 0 0 1 6.5 7h4"/>',
  download: '<path d="M12 4.5v10M7.5 10.5 12 15l4.5-4.5M5.5 19.5h13"/>',
  chevron: '<path d="m9.5 6.5 5.5 5.5-5.5 5.5"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
  speaker: '<path d="M4 9.5h3.2L12 5.6v12.8l-4.8-3.9H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/>',
};

export const icon = (name, cls = '') => {
  const span = document.createElement('span');
  span.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"${cls ? ` class="${cls}"` : ''}>${ICONS[name] ?? ''}</svg>`;
  return span.firstElementChild;
};

/** Tiny element helper. Strings become text nodes. */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'style') for (const [p, v] of Object.entries(value)) el.style.setProperty(p, v);
    else if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
}

/** Allow http(s), mailto and same-site links only. */
export function safeUrl(url, { allowMail = true } = {}) {
  if (typeof url !== 'string' || !url) return null;
  if (url.startsWith('#')) return url;
  try {
    const u = new URL(url, location.href);
    if (u.protocol === 'http:' || u.protocol === 'https:' || (allowMail && u.protocol === 'mailto:')) return url;
  } catch { /* fall through */ }
  return null;
}

const isExternal = (href) => /^https?:/i.test(href) && new URL(href).origin !== location.origin;

// ---------------------------------------------------------------- messages

export function userMessage({ text, via }) {
  return h('li', { class: 'msg msg--user' },
    h('p', { class: 'msg__bubble' }, text),
    via === 'voice' ? h('span', { class: 'msg__via' }, icon('mic'), 'Spoken') : null,
  );
}

/**
 * A reply that fills in as events stream. onPhoto(items, index, imgEls)
 * opens the photo viewer.
 */
export function assistantMessage({ onPhoto }) {
  const status = h('p', { class: 'msg__status', hidden: true });
  const body = h('div', { class: 'msg__text' });
  const el = h('li', { class: 'msg msg--ai', 'data-streaming': true }, status, body);
  let para = null;

  return {
    el,

    status(text) {
      status.textContent = text || '';
      status.hidden = !text;
    },

    text(delta) {
      status.hidden = true;
      delta.split(/\n{2,}/).forEach((piece, i) => {
        if (i > 0 || !para) {
          para = h('p');
          body.append(para);
          piece = piece.replace(/^\s+/, '');
        }
        if (piece) para.append(piece.replace(/\n/g, ' '));
      });
    },

    block(block) {
      status.hidden = true;
      const node = renderBlock(block, onPhoto);
      if (node) el.append(node);
    },

    done() {
      el.removeAttribute('data-streaming');
      status.hidden = true;
      for (const p of body.querySelectorAll('p')) if (!p.textContent.trim()) p.remove();
    },

    error(message, onRetry) {
      el.append(h('p', { class: 'msg__error', role: 'alert' }, message,
        onRetry ? h('button', { type: 'button', onclick: onRetry }, 'Try again') : null));
    },

    /** Adds the Listen control and returns it. */
    actions() {
      const button = h('button', { class: 'listen', type: 'button', 'aria-pressed': 'false' },
        h('span', { class: 'listen__bars', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'), h('i')),
        h('span', { class: 'listen__label' }, 'Listen'),
      );
      el.append(h('div', { class: 'msg__actions' }, button));
      return button;
    },
  };
}

// ---------------------------------------------------------------- blocks

function renderBlock(block, onPhoto) {
  switch (block?.type) {
    case 'gallery': return gallery(block, onPhoto);
    case 'cards': return cards(block, onPhoto);
    case 'facts': return facts(block);
    case 'links': return links(block);
    default: return null;
  }
}

function photoImg(item, sizes) {
  const src = safeUrl(item.src, { allowMail: false });
  if (!src) return null;
  return h('img', {
    src,
    alt: item.alt ?? '',
    width: item.w,
    height: item.h,
    loading: 'lazy',
    decoding: 'async',
    sizes,
  });
}

function gallery({ title, items = [] }, onPhoto) {
  const photos = items.filter((i) => safeUrl(i.src, { allowMail: false }));
  if (!photos.length) return null;
  const n = photos.length;
  const imgs = [];
  const grid = h('div', { class: 'gallery__grid' });

  photos.forEach((item, i) => {
    const img = photoImg(item);
    imgs.push(img);
    const label = n > 1 ? `Open photo ${i + 1} of ${n}: ${item.alt ?? ''}` : `Open photo: ${item.alt ?? ''}`;
    const button = h('button', { class: 'gallery__item', type: 'button', 'aria-label': label, onclick: () => onPhoto(photos, i, imgs) }, img);
    if (n > 4 && i === 3) button.append(h('span', { class: 'gallery__more', 'aria-hidden': 'true' }, `+${n - 4}`));
    grid.append(button);
  });

  const count = n >= 4 ? 'many' : String(n);
  const style = n === 1 && photos[0].w && photos[0].h ? { '--ar': String(photos[0].w / photos[0].h) } : undefined;
  return h('figure', { class: 'gallery', 'data-count': count, style }, grid, title ? h('figcaption', {}, title) : null);
}

function cards({ items = [] }, onPhoto) {
  if (!items.length) return null;
  return h('div', { class: 'cards', 'data-count': String(items.length), role: items.length > 1 ? 'list' : null },
    items.map((c) => card(c, onPhoto, items.length > 1)));
}

function card(c, onPhoto, inList) {
  let media = null;
  if (c.cover) {
    const img = photoImg(c.cover);
    if (img) media = h('button', { class: 'card__media', type: 'button', 'aria-label': `Open image: ${c.cover.alt ?? c.title}`, onclick: () => onPhoto([c.cover], 0, [img]) }, img);
  }

  const linkEls = (c.links ?? []).map((l) => {
    const href = safeUrl(l.href);
    if (!href) return null;
    const ext = isExternal(href);
    return h('a', { class: 'card__link', href, target: ext ? '_blank' : null, rel: ext ? 'noopener noreferrer' : null }, l.label, ext ? icon('external') : null);
  });

  return h('article', { class: `card card--${c.kind ?? 'project'}`, role: inList ? 'listitem' : null },
    media,
    h('div', { class: 'card__body' },
      h('h3', { class: 'card__title' }, c.title ?? ''),
      c.line ? h('p', { class: 'card__line' }, c.line) : null,
      c.facts?.length ? h('dl', { class: 'card__facts' }, c.facts.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))) : null,
      linkEls.some(Boolean) || c.note ? h('div', { class: 'card__foot' }, linkEls, c.note ? h('span', { class: 'card__note' }, c.note) : null) : null,
    ),
  );
}

function facts({ title, rows = [] }) {
  if (!rows.length) return null;
  return h('section', { class: 'facts', 'aria-label': title ?? null },
    title ? h('p', { class: 'facts__title' }, title) : null,
    h('dl', {}, rows.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
  );
}

function links({ items = [] }) {
  const rows = items.map((l) => {
    const href = safeUrl(l.href);
    if (!href) return null;
    const ext = isExternal(href);
    return h('a', {
      href,
      download: l.download ? '' : null,
      target: ext ? '_blank' : null,
      rel: ext ? 'noopener noreferrer' : null,
    },
    h('span', { class: 'links__icon' }, icon(l.icon in ICONS ? l.icon : 'chevron')),
    h('span', { class: 'links__label' }, h('b', {}, l.label ?? ''), l.value ? h('span', {}, l.value) : null),
    icon(l.download ? 'download' : ext ? 'external' : 'chevron', 'links__go'));
  }).filter(Boolean);
  if (!rows.length) return null;
  return h('nav', { class: 'links', 'aria-label': 'Links' }, rows);
}
