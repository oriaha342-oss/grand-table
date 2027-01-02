import { useEffect, useRef } from 'react';
import { STAGES } from '../data/stages.js';
import { useApp } from '../state/AppContext.jsx';
import { branchById, cartCount, DAYS, formatDishes, formatGuests, isTableOnly } from '../state/selectors.js';
import { useProgress } from '../state/useProgress.js';
import AddFood from './AddFood.jsx';
import LinkButton from './LinkButton.jsx';
import SecondaryButton from './SecondaryButton.jsx';
import SendOrder from './SendOrder.jsx';
import './UpcomingCard.css';

// הכרטיס מלווה את ההזמנה: שמורה, אצל המטבח, בהכנה ומוכנה.
// היא שמורה בטלפון ולא אצל חבר מועדון מסוים, ולכן הכרטיס אומר איפה היא ולא של מי
export default function UpcomingCard({ order, sendWindow }) {
  const { dispatch, nav } = useApp();
  const day = DAYS.find((d) => d.date === order.date);
  const { stage, title, note, last, simulated } = useProgress();
  const sent = Boolean(order.sentAt);
  const bare = isTableOnly(order);
  const text = sent && (last ? note : title);
  const said = useRef(text);
  useEffect(() => {
    if (said.current !== text && text) dispatch({ type: 'say', text });
    said.current = text;
  }, [text, dispatch]);
  return (
    <section className="card upcoming" aria-labelledby="upcoming-title">
      <div className="upcoming__head">
        <h2 className="upcoming__title" id="upcoming-title">{sent ? 'ההזמנה שלכם' : bare ? 'השולחן שלכם' : 'ההזמנה הקרובה שלכם'}</h2>
        {!sent && <LinkButton aria-label={bare ? 'פרטים ושינוי השולחן' : 'פרטים ושינוי ההזמנה'} onClick={() => nav.open('waiting')}>פרטים ושינוי</LinkButton>}
      </div>
      <p className="upcoming__when num">{sent ? text : `${day.label}, ${order.time}`}</p>
      {sent && (
        <ol className="upcoming__stages" aria-hidden="true">
          {STAGES.map(({ title }, i) => <li key={title} className={stage !== null && i <= stage ? 'is-done' : ''} />)}
        </ol>
      )}
      <p className="upcoming__where">{[sent && `${day.label}, ${order.time}`, branchById(order.branch).name, bare ? formatGuests(order.guests) : formatDishes(cartCount(order.cart)), !sent && (bare ? 'שמור בטלפון הזה' : 'שמורה בטלפון הזה'), sent && simulated && 'הדמיה'].filter(Boolean).join(' · ')}</p>
      {sent
        ? <SecondaryButton onClick={() => nav.open('status')}>מעקב אחרי ההזמנה</SecondaryButton>
        : bare ? <AddFood primary /> : <SendOrder order={order} sendWindow={sendWindow} onSent={() => nav.open('status', { kind: 'fade' })} />}
    </section>
  );
}
