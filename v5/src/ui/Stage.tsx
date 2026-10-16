import { Fragment, useLayoutEffect, useRef } from 'react';
import type { Turn } from '../chat/useConversation';
import { FloatingCard } from './FloatingCard';

/** Where the answer streams. Only the current turn is readable; the one before it dissolves upward. */
export function Stage({ turns, busy }: { turns: Turn[]; busy: boolean }) {
  const box = useRef<HTMLElement>(null);

  // keep the newest words in view when an answer outgrows the space
  useLayoutEffect(() => {
    const el = box.current;
    if (el && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight;
  }, [turns]);

  return (
    <section ref={box} className="stage" aria-busy={busy} aria-label="Conversation">
      {turns.map((turn, i) => {
        const leaving = i < turns.length - 1;
        return (
          <article key={turn.id} className="turn" data-leaving={leaving || undefined} aria-hidden={leaving || undefined}>
            {turn.query && (
              <p className="query">
                <span className="sr-only">You asked: </span>
                {turn.query}
              </p>
            )}
            <div className="answer">
              {turn.paragraphs.map((words, p) => (
                <p key={p}>
                  {words.map((word, w) => (
                    <Fragment key={w}>
                      {w > 0 && ' '}
                      <span className="word">
                        {word.em ? <span className="em">{word.text}</span> : word.text}
                        {word.tail}
                      </span>
                    </Fragment>
                  ))}
                  {!turn.done && words.length > 0 && p === turn.paragraphs.length - 1 && <span className="caret" aria-hidden="true" />}
                </p>
              ))}
            </div>
            <FloatingCard id={turn.card} className="lg:hidden" />
          </article>
        );
      })}
    </section>
  );
}
