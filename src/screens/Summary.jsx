import { animate, m } from 'framer-motion';
import { useEffect, useLayoutEffect, useRef } from 'react';
import AddFood from '../components/AddFood.jsx';
import AppBar from '../components/AppBar.jsx';
import InfoBanner from '../components/InfoBanner.jsx';
import DishName from '../components/DishName.jsx';
import LinkButton from '../components/LinkButton.jsx';
import NoteField from '../components/NoteField.jsx';
import Price from '../components/Price.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import QuantityControl from '../components/QuantityControl.jsx';
import RecommendationCard from '../components/RecommendationCard.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import TableDetails from '../components/TableDetails.jsx';
import { ALLERGENS, DISHES_PER_GUEST } from '../data/menu.js';
import { BUMP, DUR, t, useMotion } from '../motion/config.js';
import { useUpcoming } from '../state/useUpcoming.js';
import { useApp } from '../state/AppContext.jsx';
import { branchById, cartLines, cartTotal, categoryById, DAYS, formatDishes, depositTerms, formatGuests, isTableOnly, missingForTable, overLimit, recommendationOf } from '../state/selectors.js';
import './screens.css';

export default function Summary({ edit }) {
  const { state, dispatch, nav } = useApp();
  const { order: saved } = useUpcoming();
  const lines = cartLines(state.cart);
  const rec = recommendationOf(state);
  const over = overLimit(state);
  const overText = over && `בחרתם ${formatDishes(over.dishes)} ל${over.limit === DISHES_PER_GUEST ? '' : '-'}${formatGuests(state.guests)}. מראש אפשר להזמין עד ${over.limit}, בלי לספור שתייה. את השאר מזמינים בשולחן.`;
  // שולחן בלבד אפשר לשנות גם בלי להוסיף מנות
  const bare = edit && lines.length === 0 && state.upcoming && isTableOnly(state.upcoming);
  const wasBare = edit && lines.length > 0 && state.upcoming && isTableOnly(state.upcoming);
  const missing = lines.length === 0 && !bare ? 'בחרו לפחות מנה אחת' : missingForTable(state) ?? (over && `עד ${over.limit} מנות מראש`);
  const total = cartTotal(state.cart);
  const { reduced } = useMotion();
  // בהזמנה מהירה לא עברו במסך המנות, ולכן פותחים אותו כעריכה
  const cameFromDishes = !edit && (state.stack.at(-2)?.screen === 'dishes' || state.approved);
  const openMenu = () => (cameFromDishes ? nav.back() : nav.push('dishes', true));
  // הכפתור ננעל ברגע שעוברים את המגבלה, ולכן הסיבה נאמרת גם בקול
  const wasOver = useRef(false);
  useEffect(() => {
    if (over && !wasOver.current) dispatch({ type: 'say', text: overText });
    wasOver.current = Boolean(over);
  }, [over, overText, dispatch]);
  const list = useRef(null);
  const dishes = useRef(null);
  const removed = useRef(false);
  const flight = useRef(null);

  // שורת הרול המומלץ עוברת מהכרטיס אל מקומה ברשימה
  useLayoutEffect(() => {
    if (!flight.current) return;
    const { id, rect } = flight.current;
    flight.current = null;
    const row = list.current?.querySelector(`[data-dish="${id}"]`);
    if (!row || !rect) return;
    const to = row.getBoundingClientRect();
    animate(row, { y: [rect.top - to.top, 0], opacity: [0.4, 1] }, t(DUR.fly));
  }, [state.cart]);

  // שורה שנמחקה לוקחת איתה את הכפתור: הפוקוס עובר לרשימה
  useEffect(() => {
    if (!removed.current) return;
    removed.current = false;
    dishes.current.focus({ preventScroll: true });
  }, [state.cart]);
  const changeQty = (id, qty, delta) => {
    removed.current = qty + delta === 0;
    dispatch({ type: 'qty', id, delta });
  };

  const approve = () => {
    if (edit) return nav.replace('waiting', { kind: 'back' });
    dispatch({ type: 'approve', at: Date.now() });
    nav.push('confirm');
  };
  return (
    <>
      <AppBar title={bare ? 'שינוי השולחן' : edit ? 'שינוי ההזמנה' : 'בדקו שהכול נכון'} onBack={edit ? undefined : nav.back} />
      {!edit && <ProgressSteps current={3} />}
      <div className="body body--safe stack">
        <TableDetails state={state} onChange={(screen) => nav.push(screen, true)} />
        <div className="card" ref={dishes} role="group" aria-label="המנות בהזמנה" tabIndex={-1} data-landing>
          {lines.length === 0 && (
            <div className="empty">
              <p>{bare ? 'שולחן בלי הזמנה מראש' : 'אין מנות בהזמנה'}</p>
              {bare ? <AddFood /> : <SecondaryButton onClick={openMenu}>חזרה לתפריט</SecondaryButton>}
            </div>
          )}
          <ul ref={list}>
            {lines.map(({ dish, qty }) => (
              <li className="line" key={dish.id} data-dish={dish.id}>
                <div className="line__text">
                  <p className="line__name"><DishName dish={dish} /></p>
                  {categoryById(dish.category).lineNote && <p className="line__note">{categoryById(dish.category).lineNote}</p>}
                  <Price value={dish.price * qty} className="line__price" />
                </div>
                <QuantityControl value={qty} onChange={(delta) => changeQty(dish.id, qty, delta)} lessLabel={`להפחית ${dish.name}`} moreLabel={`להוסיף עוד ${dish.name}`} />
              </li>
            ))}
          </ul>
          {lines.length > 0 && !cameFromDishes && <LinkButton onClick={openMenu}>הוספת מנות</LinkButton>}
        </div>
        {over && <InfoBanner tone="calm">{overText}</InfoBanner>}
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
        {wasBare && <InfoBanner tone="calm">כשמזמינים אוכל אין פיקדון על השולחן. הערבות היא רק על האוכל, וחלה כששולחים למטבח.</InfoBanner>}
        {bare && !missing && <p className="timing">{depositTerms(state)}</p>}
        {!bare && <NoteField value={state.note} onChange={(text) => dispatch({ type: 'note', text })} />}
        {!bare && <p className="fine">{ALLERGENS}</p>}
        {!bare && <p className="total"><span>סה״כ</span>
          <m.span key={total} initial={false} animate={reduced ? undefined : { scale: BUMP }} transition={t(DUR.add)}><Price value={total} /></m.span>
        </p>}
        {/* בטלפון נשמרת הזמנה אחת */}
        {!edit && saved?.sentAt && <InfoBanner tone="calm">ההזמנה הקודמת כבר אצל המטבח ותוגש כרגיל. אחרי האישור יופיע במסך הפתיחה רק המצב של ההזמנה החדשה.</InfoBanner>}
        {!edit && saved && !saved.sentAt && <InfoBanner tone="calm">{`יש לכם כבר הזמנה שמורה: ${DAYS.find((d) => d.date === saved.date).label}, ${saved.time}, ${branchById(saved.branch).name}. האישור יחליף אותה בהזמנה הזאת.`}</InfoBanner>}
        <PrimaryButton disabled={Boolean(missing)} onClick={approve}>{missing ?? (edit ? 'שמירת השינויים' : 'אישור הזמנה')}</PrimaryButton>
      </div>
    </>
  );
}
