import { AnimatePresence, m } from 'framer-motion';
import { DUR, RISE, useMotion } from '../motion/config.js';
import { useEffect, useRef } from 'react';
import DishName from './DishName.jsx';
import LinkButton from './LinkButton.jsx';
import Price from './Price.jsx';
import SecondaryButton from './SecondaryButton.jsx';
import './RecommendationCard.css';

// הכפתור שנלחץ נעלם עם ההחלטה: הפוקוס עובר לכפתור הראשון במצב החדש
function Face({ acted, children, ...rest }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!acted.current) return;
    acted.current = false;
    ref.current.querySelector('button').focus({ preventScroll: true });
  }, [acted]);
  return <m.div ref={ref} {...rest}>{children}</m.div>;
}

export default function RecommendationCard({ title, dish, decision, onAdd, onSkip, onUndo }) {
  const { enter } = useMotion();
  const row = useRef(null);
  const acted = useRef(false);
  const act = (fn) => {
    acted.current = true;
    fn();
  };
  return (
    <m.section className="rec" aria-label="המלצה" {...enter({ y: RISE }, DUR.rec, { delay: DUR.recDelay })}>
      <AnimatePresence mode="wait" initial={false}>
        {decision ? (
          <Face key="done" acted={acted} className="rec__done" {...enter({}, DUR.add)}>
            <span>{decision === 'added' ? <>נוסף: <DishName dish={dish} /></> : 'דילגתם על ההמלצה'}</span>
            <LinkButton onClick={() => act(onUndo)}>ביטול</LinkButton>
          </Face>
        ) : (
          <Face key="open" acted={acted} className="rec__open" {...enter({}, DUR.add)}>
            <div>
              <h2 className="rec__title">{title}</h2>
              <p className="rec__dish" ref={row}><span><DishName dish={dish} /></span><Price value={dish.price} plus className="rec__price" /></p>
            </div>
            <div className="rec__actions">
              <SecondaryButton compact onClick={() => act(() => onAdd(row.current?.getBoundingClientRect()))}>להוסיף</SecondaryButton>
              <SecondaryButton compact onClick={() => act(onSkip)}>לא תודה</SecondaryButton>
            </div>
          </Face>
        )}
      </AnimatePresence>
    </m.section>
  );
}
