import { ArrowUp, Square } from 'lucide-react';
import { useEffect, useState, type RefObject } from 'react';

const PROMPTS = [
  'Ask me about my C++ systems work at 1337…',
  'How did you build Exatorrent?',
  "What's your stack?",
  'Show me MediFlow',
  'What do you run on llama.cpp?',
  'Can I see your résumé?',
  'Are you actually Zakaria?',
];

interface Props {
  value: string;
  busy: boolean;
  input: RefObject<HTMLInputElement | null>;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onStop: () => void;
}

export function Composer({ value, busy, input, onChange, onSubmit, onStop }: Props) {
  const [hint, setHint] = useState(0);
  const empty = value.length === 0;

  useEffect(() => {
    if (!empty) return;
    const timer = setInterval(() => setHint((n) => (n + 1) % PROMPTS.length), 3800);
    return () => clearInterval(timer);
  }, [empty]);

  return (
    <form
      className="composer"
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) onSubmit(value);
      }}
    >
      <label htmlFor="ask" className="sr-only">
        Ask me anything
      </label>
      <div className="relative min-w-0 flex-1">
        <input
          id="ask"
          ref={input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="send"
          maxLength={500}
          className="composer-input"
        />
        <div className="hints" aria-hidden="true" hidden={!empty}>
          {PROMPTS.map((prompt, n) => (
            <span key={prompt} className="hint" data-on={n === hint || undefined}>
              {prompt}
            </span>
          ))}
        </div>
      </div>
      {busy ? (
        <button key="stop" type="button" className="composer-action" data-visible onClick={onStop} aria-label="Stop answering">
          <Square size={13} fill="currentColor" strokeWidth={0} />
        </button>
      ) : (
        <button key="send" type="submit" className="composer-action" data-visible={!empty || undefined} disabled={empty} aria-label="Send">
          <ArrowUp size={17} strokeWidth={2.2} />
        </button>
      )}
    </form>
  );
}
