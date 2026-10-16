import { useEffect, useRef, type RefObject } from 'react';
import { OrbEngine, type OrbState } from './engine';

interface Props {
  state: OrbState;
  /** The element the orb sits in; the engine reads its box every frame. */
  slot: RefObject<HTMLElement | null>;
  /** Filled with the running engine so keystrokes and words can reach it. */
  engine: RefObject<OrbEngine | null>;
  onUnsupported: () => void;
}

/** Full-viewport WebGL layer behind everything else. */
export function Orb({ state, slot, engine, onUnsupported }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const fail = useRef(onUnsupported);
  const initial = useRef(state);

  useEffect(() => {
    if (!host.current) return;
    let orb: OrbEngine;
    try {
      orb = new OrbEngine(host.current, {
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
        lowPower: matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4,
      });
    } catch (error) {
      console.warn('[orb] no WebGL, falling back to the CSS orb:', error);
      fail.current();
      return;
    }
    orb.setSlot(slot.current);
    orb.setState(initial.current);
    engine.current = orb;
    return () => {
      orb.dispose();
      engine.current = null;
    };
  }, [engine, slot]);

  useEffect(() => {
    engine.current?.setState(state);
  }, [engine, state]);

  return <div ref={host} className="orb-layer" aria-hidden="true" />;
}
