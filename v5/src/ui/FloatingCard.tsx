import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import { useState } from 'react';
import { cards, type CardId } from '../persona/profile';

/** A translucent card that materialises when it's asked for and dissolves when the topic moves on. */
export function FloatingCard({ id, className = '' }: { id: CardId | null; className?: string }) {
  const [shown, setShown] = useState(id);
  const [prev, setPrev] = useState(id);
  // keep the last card around while it plays its exit
  if (id !== prev) {
    setPrev(id);
    if (id) setShown(id);
  }
  if (!shown) return null;

  const card = cards[shown];
  const leaving = id !== shown;
  return (
    <div className={`card-float ${className}`}>
      <aside
        key={shown}
        className="card"
        data-leaving={leaving || undefined}
        aria-hidden={leaving || undefined}
        aria-label={card.title}
        onAnimationEnd={() => leaving && setShown(null)}
      >
        <p className="card-kicker">{card.kicker}</p>
        <h2 className="card-title">{card.title}</h2>
        <p className="card-line">{card.line}</p>
        {card.chips && (
          <ul className="card-chips">
            {card.chips.map((chip) => (
              <li key={chip}>{chip}</li>
            ))}
          </ul>
        )}
        {card.links.length > 0 && (
          <ul className="card-links">
            {card.links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  {...(link.download ? { download: '' } : { target: '_blank', rel: 'noreferrer' })}
                  tabIndex={leaving ? -1 : undefined}
                >
                  {link.label}
                  {link.download ? <ArrowDownToLine size={13} /> : <ArrowUpRight size={13} />}
                </a>
              </li>
            ))}
          </ul>
        )}
        {card.note && <p className="card-note">{card.note}</p>}
      </aside>
    </div>
  );
}
