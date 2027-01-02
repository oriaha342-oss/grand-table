import { useEffect, useRef, useState } from 'react';
import Bon from '../components/Bon.jsx';
import LinkButton from '../components/LinkButton.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import SendOrder from '../components/SendOrder.jsx';
import { TABLE_NUMBER } from '../data/menu.js';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import { currentEntry } from '../state/reducer.js';
import { cartCount, DAYS, formatDishes } from '../state/selectors.js';
import { useSendWindow } from '../state/sendWindow.js';
import { useApproved } from '../state/useApproved.js';
import './screens.css';

// הבחירה לשלוח אחר כך כבר נקלטה: זו הזמנה שמורה, לא אותה שאלה שוב. במבחן השליחה נשארת כפתור רגוע.
// הנוסח לא רומז מתי לשלוח, כי זה מה שהמבחן בודק
export default function Waiting() {
  const { state: live, nav } = useApp();
  const state = useApproved(live);
  const { atTable } = live;
  const byClock = useSendWindow({ ...state, date: DAYS[state.day].date });
  const sendWindow = atTable ? 'open' : byClock; // מי שכבר יושב לא מחכה לשעון
  // מהכרטיס חוזרים למסך שממנו פתחו, וישר מהאישור חוזרים לפתיחה
  const [opened] = useState(() => Boolean(currentEntry(live).opened));
  const [asking, setAsking] = useState(false);
  const manage = useRef(null);
  const moved = useRef(false);
  // הכפתור שנלחץ מתחלף: הפוקוס עובר לשאלה, ובחזרה
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    manage.current.querySelector(asking ? 'p' : 'button:last-child').focus({ preventScroll: true });
    if (asking) manage.current.scrollIntoView({ block: 'nearest' });
  }, [asking]);
  const ask = (value) => {
    moved.current = true;
    setAsking(value);
  };
  return (
    <div className="body body--safe stack waiting">
      <h1 className="hero__title" tabIndex={-1} data-heading>{atTable ? `הגעתם לשולחן ${TABLE_NUMBER}` : 'ההזמנה שמורה'}</h1>
      <p className="hero__note">{atTable ? 'לחיצה אחת, והמטבח מתחיל.' : TEST_MODE ? 'בחרתם לשלוח אחר כך. ההזמנה תחכה לכם כאן.' : 'ההזמנה תחכה לכם במסך הפתיחה, בטלפון הזה.'}</p>
      <div className="waiting__card">
        <Bon state={state} />
        <p className="waiting__kitchen">{`${formatDishes(cartCount(state.cart))} בהמתנה. המטבח עוד לא התחיל.`}</p>
        <SendOrder order={state} sendWindow={sendWindow} secondary={TEST_MODE} onSent={() => nav.replace('status', { kind: 'fade' })} />
      </div>
      <div className="waiting__manage" ref={manage}>
        {asking ? (
          <div className="card empty" role="group" aria-label="ביטול ההזמנה">
            <p tabIndex={-1} data-landing>לבטל את השולחן ואת המנות?</p>
            <SecondaryButton onClick={() => nav.home('ההזמנה בוטלה')}>כן, לבטל</SecondaryButton>
            <LinkButton onClick={() => ask(false)}>להשאיר את ההזמנה</LinkButton>
          </div>
        ) : (
          <>
            <LinkButton onClick={() => nav.replace('summary', { edit: true })}>שינוי ההזמנה</LinkButton>
            <LinkButton onClick={() => ask(true)}>ביטול ההזמנה</LinkButton>
          </>
        )}
      </div>
      {!TEST_MODE && <LinkButton onClick={opened ? nav.back : nav.leave}>{opened ? 'חזרה' : 'למסך הראשי'}</LinkButton>}
    </div>
  );
}
