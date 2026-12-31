import { animate, m } from 'framer-motion';
import { useLayoutEffect, useRef } from 'react';
import AppBar from '../components/AppBar.jsx';
import DishPlate from '../components/DishPlate.jsx';
import LinkButton from '../components/LinkButton.jsx';
import Price from '../components/Price.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import QuantityControl from '../components/QuantityControl.jsx';
import RecommendationCard from '../components/RecommendationCard.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import TableDetails from '../components/TableDetails.jsx';
import { BUMP, DUR, t, useMotion } from '../motion/config.js';
import { useApp } from '../state/AppContext.jsx';
import { cartLines, cartTotal, missingForTable, recommendationOf } from '../state/selectors.js';
import './screens.css';

export default function Summary() {
  const { state, dispatch, nav } = useApp();
  const lines = cartLines(state.cart);
  const rec = recommendationOf(state);
  const missing = lines.length === 0 ? 'בחרו לפחות מנה אחת' : missingForTable(state);
  const total = cartTotal(state.cart);
  const { reduced } = useMotion();
  // בהזמנה מהירה לא עברו במסך המנות, ולכן פותחים אותו כעריכה
  const cameFromDishes = state.stack.at(-2)?.screen === 'dishes' || state.approved;
  const openMenu = () => (cameFromDishes ? nav.back() : nav.push('dishes', true));
  const list = useRef(null);
  const flight = useRef(null);

  // הצלחת של הרול המומלץ עוברת מהכרטיס אל השורה החדשה ברשימה
  useLayoutEffect(() => {
    if (!flight.current) return;
    const { id, rect } = flight.current;
    flight.current = null;
    const plate = list.current?.querySelector(`[data-dish="${id}"] .plate`);
    if (!plate || !rect) return;
    const to = plate.getBoundingClientRect();
    const zoom = to.width / plate.offsetWidth; // המסגרת במחשב עשויה להיות מוקטנת
    const middle = (r) => [r.left + r.width / 2, r.top + r.height / 2];
    const [fromX, fromY] = middle(rect);
    const [toX, toY] = middle(to);
    animate(plate, { x: [(fromX - toX) / zoom, 0], y: [(fromY - toY) / zoom, 0], scale: [rect.width / to.width, 1] }, t(DUR.fly));
  }, [state.cart]);

  const approve = () => {
    dispatch({ type: 'approve' });
    nav.push('confirm');
  };
  return (
    <>
      <AppBar title="בדקו שהכול נכון" onBack={nav.back} />
      <ProgressSteps current={3} />
      <div className="body body--safe stack">
        <TableDetails state={state} onChange={(screen) => nav.push(screen, true)} />
        <div className="card">
          {lines.length === 0 && (
            <div className="empty">
              <p>אין מנות בהזמנה</p>
              <SecondaryButton onClick={openMenu}>חזרה לתפריט</SecondaryButton>
            </div>
          )}
          <ul ref={list}>
            {lines.map(({ dish, qty }) => (
              <li className="line" key={dish.id} data-dish={dish.id}>
                <DishPlate dish={dish} size="sm" />
                <div className="line__text">
                  <p className="line__name">{dish.name}</p>
                  <Price value={dish.price * qty} className="line__price" />
                </div>
                <QuantityControl value={qty} onChange={(delta) => dispatch({ type: 'qty', id: dish.id, delta })} lessLabel={`להפחית ${dish.name}`} moreLabel={`להוסיף עוד ${dish.name}`} />
              </li>
            ))}
          </ul>
          {lines.length > 0 && !cameFromDishes && <LinkButton onClick={openMenu}>הוספת מנות</LinkButton>}
        </div>
        {rec && (
          <RecommendationCard
            {...rec}
            onAdd={(rect) => {
              flight.current = reduced ? null : { id: rec.dish.id, rect };
              dispatch({ type: 'recommend', decision: 'added' });
            }}
            onSkip={() => dispatch({ type: 'recommend', decision: 'skipped' })}
            onUndo={() => dispatch({ type: 'undo-recommend' })}
          />
        )}
        <p className="total"><span>סה״כ</span>
          <m.span key={total} initial={false} animate={reduced ? undefined : { scale: BUMP }} transition={t(DUR.add)}><Price value={total} /></m.span>
        </p>
        <PrimaryButton disabled={Boolean(missing)} onClick={approve}>{missing ?? 'אישור הזמנה'}</PrimaryButton>
      </div>
    </>
  );
}
