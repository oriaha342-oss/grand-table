import { useEffect, useRef, useState } from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';
import DishName from '../components/DishName.jsx';
import LinkButton from '../components/LinkButton.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { TABLE_NUMBER } from '../data/menu.js';
import { formatGuests } from '../state/selectors.js';
import { KITCHEN_ON, ROOM } from './config.js';
import QrCode from './QrCode.jsx';
import { useKitchenOrders } from './useKitchenOrders.js';
import './Kitchen.css';

const COLUMNS = [
  { stage: 0, title: 'התקבלו', next: 'להתחיל להכין' },
  { stage: 1, title: 'בהכנה', next: 'מוכן להגשה' },
  { stage: 2, title: 'מוכנות', next: 'הוגש' },
];
const LINE = { connecting: 'מתחברים', live: 'מחובר, הזמנות נכנסות לבד', lost: 'אין חיבור. הזמנות חדשות לא יופיעו עד שיחזור', off: 'החיבור לשירות עוד לא הוגדר' };
const hour = new Intl.DateTimeFormat('he-IL', { hour: '2-digit', minute: '2-digit' });
const ago = (ms) => {
  const minutes = Math.floor(ms / 60000);
  return minutes < 1 ? 'עכשיו' : minutes === 1 ? 'לפני דקה' : minutes < 60 ? `לפני ${minutes} דקות` : null;
};

function Ticket({ order, next, onNext, onHide, now }) {
  const { number, branch, day, time, guests, atTable, lines, note, sentAt, cancelled, pending } = order;
  const since = ago(now - sentAt);
  return (
    <li className={`ticket bon ${cancelled ? 'is-cancelled' : ''}`}>
      <article className="bon__paper" aria-label={`הזמנה ${number}`}>
        <div className="ticket__head">
          <h3 className="ticket__number num"><bdi>{number}</bdi></h3>
          <p className="ticket__sent num">{[hour.format(sentAt), since].filter(Boolean).join(' · ')}</p>
        </div>
        <p className={`ticket__place ${atTable ? 'is-seated' : ''}`}>{cancelled ? 'בוטלה על ידי האורחים' : atTable ? `יושבים בשולחן ${TABLE_NUMBER}` : 'עוד לא הגיעו'}</p>
        <ul className="bon__dishes">
          {lines.map(({ dish, qty }) => (
            <li className="ticket__dish" key={dish.id}><span className="ticket__qty num">{qty}</span><span><DishName dish={dish} /></span></li>
          ))}
        </ul>
        {note && <p className="ticket__note">{`הערה: ${note}`}</p>}
        <p className="ticket__where">{`${branch.name} · ${day}, ${time} · ${formatGuests(guests)}`}</p>
        {cancelled
          ? <LinkButton onClick={onHide}>הסרה מהמסך</LinkButton>
          : <PrimaryButton blocked={pending} onClick={onNext} aria-label={`${next}, הזמנה ${number}`}>{next}</PrimaryButton>}
      </article>
    </li>
  );
}

export default function Kitchen() {
  const { orders, line, arrived, advance, hide, hideAll, hidden, showAll } = useKitchenOrders();
  const [code, setCode] = useState(false);
  const [now, setNow] = useState(Date.now());
  const title = useRef(null);
  useEffect(() => {
    document.title = 'מסך המטבח · גרנד טייבל · פרוטוטייפ אקדמי';
    const timer = setInterval(() => setNow(Date.now()), 10000);
    return () => clearInterval(timer);
  }, []);
  const guest = new URL(window.location.pathname, window.location.origin);
  guest.searchParams.set('demo', '1');
  if (ROOM !== 'main') guest.searchParams.set('room', ROOM);
  const empty = orders.length === 0;
  return (
    <LazyMotion features={domAnimation} strict>
      <main className="kitchen">
        <header className="kitchen__bar on-dark">
          <h1 className="kitchen__title" ref={title} tabIndex={-1} data-heading>מסך המטבח</h1>
          <p className={`kitchen__line is-${line}`} role="status">{LINE[line]}</p>
          <div className="kitchen__actions">
            {!empty && <LinkButton aria-expanded={code} onClick={() => setCode(!code)}>{code ? 'הסתרת הקוד' : 'קוד להזמנה'}</LinkButton>}
            {!empty && <LinkButton onClick={() => { hideAll(); title.current.focus(); }}>ניקוי המסך</LinkButton>}
            {empty && hidden && <LinkButton onClick={() => { showAll(); title.current.focus(); }}>החזרת ההזמנות שנוקו</LinkButton>}
          </div>
        </header>
        <p className="sr-only" aria-live="polite">{arrived}</p>
        {(empty || code) && KITCHEN_ON && (
          <section className="kitchen__invite on-dark">
            <QrCode value={guest.href} />
            <div>
              <h2 className="kitchen__title">{empty ? 'מחכים להזמנה הראשונה' : 'להזמנה מהטלפון'}</h2>
              <p>סרקו, הזמינו, ולחצו "שלחו למטבח". ההזמנה תופיע כאן.</p>
            </div>
          </section>
        )}
        {!empty && (
          <div className="kitchen__columns">
            {COLUMNS.map(({ stage, title, next }) => {
              const list = orders.filter((o) => Math.max(0, o.stage) === stage);
              return (
                <section key={stage} className="kitchen__column" aria-labelledby={`column-${stage}`}>
                  <h2 className="kitchen__heading" id={`column-${stage}`}>{title} <span className="num">{list.length}</span></h2>
                  <ul className="kitchen__list">
                    {list.map((order) => <Ticket key={order.id} order={order} next={next} now={now} onNext={() => advance(order.id, stage + 1)} onHide={() => hide(order.id)} />)}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
        <p className="kitchen__fine on-dark">פרוטוטייפ אקדמי. ההזמנות עוברות באמת מהטלפון למסך הזה, ולא מגיעות למסעדה.</p>
      </main>
    </LazyMotion>
  );
}
