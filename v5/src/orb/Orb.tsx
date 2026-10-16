import { useEffect, useRef, type RefObject } from 'react';
import type { OrbEngine, OrbState } from './engine';

interface Props {
  state: OrbState;
  /** The element the orb sits in; the engine reads its box every frame. */
  slot: RefObject<HTMLElement | null>;
  /** Filled with the running engine so keystrokes and words can reach it. */
  engine: RefObject<OrbEngine | null>;
  onUnsupported: () => void;
}

/** Full-viewport WebGL layer behind everything else. Three.js loads in its own chunk, after the text. */
export function Orb({ state, slot, engine, onUnsupported }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ state, onUnsupported });

  useEffect(() => {
    latest.current = { state, onUnsupported };
    engine.current?.setState(state);
  }, [engine, state, onUnsupported]);

  useEffect(() => {
    let orb: OrbEngine | null = null;
    let cancelled = false;
    import('./engine')
      .then(({ OrbEngine }) => {
        if (cancelled || !host.current) return;
        orb = new OrbEngine(host.current, {
          reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
          lowPower: matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4,
        });
        orb.setSlot(slot.current);
        orb.setState(latest.current.state);
        engine.current = orb;
      })
      .catch((error: unknown) => {
        console.warn('[orb] no WebGL, falling back to the CSS orb:', error);
        if (!cancelled) latest.current.onUnsupported();
      });
    return () => {
      cancelled = true;
      orb?.dispose();
      engine.current = null;
    };
  }, [engine, slot]);

  return <div ref={host} className="orb-layer" aria-hidden="true" />;
}
