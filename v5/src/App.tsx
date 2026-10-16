import { useCallback, useEffect, useRef, useState } from 'react';
import { useConversation } from './chat/useConversation';
import type { OrbEngine, OrbState } from './orb/engine';
import { Orb } from './orb/Orb';
import { Composer } from './ui/Composer';
import { FloatingCard } from './ui/FloatingCard';
import { Stage } from './ui/Stage';

const touch = () => matchMedia('(pointer: coarse)').matches;

export default function App() {
  const engine = useRef<OrbEngine | null>(null);
  const slot = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState('');
  const [webgl, setWebgl] = useState(true);

  const pulse = useCallback(() => engine.current?.pulse(), []);
  const { turns, phase, announcement, ask, stop, greet } = useConversation(pulse);

  const busy = phase !== 'idle';
  const orbState: OrbState = busy ? phase : draft.trim() ? 'listening' : 'idle';
  const asked = turns.some((turn) => turn.query);
  const card = turns.at(-1)?.card ?? null;

  // say hello once the orb has had a moment to form
  useEffect(() => {
    const timer = setTimeout(greet, 1100);
    return () => clearTimeout(timer);
  }, [greet]);

  // type anywhere to talk; Escape stops an answer or clears the field
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const field = input.current;
      if (!field) return;
      if (event.key === 'Escape') {
        if (busy) stop();
        else if (document.activeElement === field) setDraft('');
        return;
      }
      const printable = event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey;
      const target = event.target as HTMLElement;
      if (printable && !target.closest('a, button, input, textarea, [contenteditable]')) field.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [busy, stop]);

  return (
    <>
      {webgl && <Orb state={orbState} slot={slot} engine={engine} onUnsupported={() => setWebgl(false)} />}
      <div className="vignette" aria-hidden="true" />

      <main className="shell">
        <h1 className="sr-only">Zakaria Didah, software engineer</h1>
        <p className="sr-only">
          This page is a conversation with an AI version of me. Ask a question in the field at the bottom; the answer appears
          above it.
        </p>

        <div ref={slot} className="slot" data-compact={asked || undefined}>
          {!webgl && <div className="orb-fallback" data-state={orbState} aria-hidden="true" />}
          <FloatingCard id={card} className="card-side hidden lg:block" />
        </div>

        <Stage turns={turns} busy={busy} />

        <Composer
          value={draft}
          busy={busy}
          input={input}
          onChange={(value) => {
            engine.current?.keystroke();
            setDraft(value);
          }}
          onSubmit={(value) => {
            ask(value);
            setDraft('');
            // on phones, drop the keyboard so the answer has room
            if (touch()) input.current?.blur();
          }}
          onStop={stop}
        />

        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
      </main>

      <div className="grain" aria-hidden="true" />
    </>
  );
}
