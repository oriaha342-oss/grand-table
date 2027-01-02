import { m } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { DUR, t, useMotion } from '../motion/config.js';
import { LUNCH_NOTE } from '../state/reducer.js';
import { dishesOf } from '../state/selectors.js';
import Price from './Price.jsx';
import SecondaryButton from './SecondaryButton.jsx';
import './LunchCard.css';

const SHOWN = 3;

// נפתח מתחת לשעות הצהריים כשבוחרים אחת מהן, ונסגר כשעוברים לערב
export default function LunchCard({ onOpen }) {
  const { reduced } = useMotion();
  const card = useRef(null);
  const all = dishesOf('business');
  const show = () => card.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  useEffect(() => {
    if (reduced) show();
  }, []);
  const folded = reduced ? { opacity: 0 } : { height: 0, opacity: 0 };
  return (
    <m.div className="lunch" ref={card} initial={folded} animate={reduced ? { opacity: 1 } : { height: 'auto', opacity: 1 }} exit={folded} transition={t(reduced ? DUR.reduced : DUR.rec)} onAnimationComplete={(to) => to.opacity === 1 && show()}>
      <div className="lunch__card">
        <p className="lunch__title"><UtensilsCrossed size={20} strokeWidth={1.75} aria-hidden="true" />{LUNCH_NOTE}</p>
        <ul>
          {all.slice(0, SHOWN).map((dish) => (
            <li className="lunch__dish" key={dish.id}>
              <span>{dish.name.replace(/^עסקית /, '')}</span>
              <Price value={dish.price} className="lunch__price" />
            </li>
          ))}
        </ul>
        {onOpen && <SecondaryButton className="button--compact lunch__open" onClick={onOpen}>{`לכל ${all.length} העסקיות`}</SecondaryButton>}
      </div>
    </m.div>
  );
}
