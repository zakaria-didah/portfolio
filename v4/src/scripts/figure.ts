/** Shared pause state for animated figures; scripts listen for `figure:pause` on the figure. */
export function isPaused(figure: Element | null | undefined) {
  return !!figure?.hasAttribute('data-paused');
}

export function setPaused(figure: HTMLElement | null | undefined, paused: boolean) {
  if (!figure) return;
  figure.toggleAttribute('data-paused', paused);
  const btn = figure.querySelector<HTMLButtonElement>('[data-fig-pause]');
  if (btn) {
    btn.setAttribute('aria-pressed', String(paused));
    const label = btn.querySelector('span');
    if (label) label.textContent = paused ? 'Play' : 'Pause';
  }
  figure.dispatchEvent(new CustomEvent('figure:pause', { detail: paused }));
}
