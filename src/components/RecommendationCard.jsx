import { AnimatePresence, m } from 'framer-motion';
import { DUR, RISE, useMotion } from '../motion/config.js';
import { useRef } from 'react';
import LinkButton from './LinkButton.jsx';
import Price from './Price.jsx';
import SecondaryButton from './SecondaryButton.jsx';
import './RecommendationCard.css';

export default function RecommendationCard({ title, dish, decision, onAdd, onSkip, onUndo }) {
  const { enter } = useMotion();
  const row = useRef(null);
  return (
    <m.section className="rec" aria-label="המלצה" {...enter({ y: RISE }, DUR.rec, { delay: DUR.recDelay })}>
      <AnimatePresence mode="wait" initial={false}>
        {decision ? (
          <m.div key="done" className="rec__done" {...enter({}, DUR.add)}>
            <span>{decision === 'added' ? `נוסף: ${dish.name}` : 'דילגת'}</span>
            <LinkButton onClick={onUndo}>ביטול</LinkButton>
          </m.div>
        ) : (
          <m.div key="open" className="rec__open" {...enter({}, DUR.add)}>
            <div>
              <h2 className="rec__title">{title}</h2>
              <p className="rec__dish" ref={row}><span>{dish.name}</span><Price value={dish.price} plus className="rec__price" /></p>
            </div>
            <div className="rec__actions">
              <SecondaryButton compact onClick={() => onAdd(row.current?.getBoundingClientRect())}>להוסיף</SecondaryButton>
              <SecondaryButton compact onClick={onSkip}>לא תודה</SecondaryButton>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </m.section>
  );
}
