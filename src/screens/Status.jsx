import { useEffect, useRef, useState } from 'react';
import Bon from '../components/Bon.jsx';
import LinkButton from '../components/LinkButton.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import RollingMaki from '../components/RollingMaki.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import StatusTracker from '../components/StatusTracker.jsx';
import { STAGES } from '../data/stages.js';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import { loadLink } from '../kitchen/useKitchenLink.js';
import { useProgress } from '../state/useProgress.js';
import './screens.css';

const GUARD_MS = 600;
const JUST_SENT_MS = 1500;
const CANCEL_MS = 6000;
const SIMULATED = 'הדמיה: אין מסך מטבח מחובר, והשלבים מתקדמים לבד.';
const DEMO_NOTE = 'הדמיה: לא חויבתם ולא נשמר אמצעי תשלום.';

export default function Status() {
  const { state, dispatch, nav } = useApp();
  const [sentAt] = useState(state.sentAt);
  // מי שחזר מהכרטיס כבר ראה את המאקי מתגלגל
  const [justSent] = useState(() => Date.now() - sentAt < JUST_SENT_MS);
  const { title, note, stage, last, linked, delivered, simulated, id, canSimulate } = useProgress();
  const [cancelling, setCancelling] = useState(null); // null, wait או slow
  // רק מי שעבר דרך מסך הערבות ראה כפתורי תשלום
  const demoPaid = !TEST_MODE && !state.atTable;
  const heading = useRef(null);
  const cancel = useRef(null);
  // כפתור הביטול נעלם כשהמטבח מתחיל. מי שהפוקוס שלו היה עליו עובר לכותרת
  const held = useRef(false);
  if (stage > 0 && cancel.current?.contains(document.activeElement)) held.current = true;
  useEffect(() => {
    if (!held.current) return;
    held.current = false;
    heading.current.focus({ preventScroll: true });
  }, [stage]);
  useEffect(() => {
    dispatch({ type: 'say', text: last ? note : title });
  }, [title, note, last, dispatch]);
  // לחיצה נוספת על "שלחו למטבח" לא תסיים את ההזמנה בטעות
  const shownAt = useRef(0);
  useEffect(() => void (shownAt.current = performance.now()), []);
  // הזמנה שעוד בהכנה ממשיכה להופיע בכרטיס. אחרי שראו שהיא מוכנה היא הסתיימה
  const leave = () => {
    if (performance.now() - shownAt.current <= GUARD_MS) return;
    if (TEST_MODE || last) nav.home();
    else nav.leave();
  };
  // הזמנה שהגיעה למטבח מתבטלת רק כשהמטבח קיבל את הביטול, ואז המסך מתחלף לבד
  useEffect(() => {
    if (cancelling !== 'wait') return undefined;
    const timer = setTimeout(() => setCancelling('slow'), CANCEL_MS);
    return () => clearTimeout(timer);
  }, [cancelling]);
  const cancelSend = () => {
    const sent = linked && loadLink().then(({ cancelOrder }) => cancelOrder(id));
    if (!delivered) {
      if (sent) sent.catch(() => {});
      return nav.replace('waiting', { kind: 'back' });
    }
    setCancelling('wait');
    return sent.catch(() => {
      setCancelling(null);
      dispatch({ type: 'say', text: 'המטבח כבר התחיל, ולכן השליחה לא בוטלה' });
    });
  };
  return (
    <div className="body body--safe stack">
      <div className="hero top-safe">
        <RollingMaki still={!justSent} />
        <h1 className="hero__title" ref={heading} tabIndex={-1} data-heading>{title}</h1>
        <p className="hero__note">{note}</p>
        {simulated && <p className="hero__demo">{SIMULATED}</p>}
        {demoPaid && <p className="hero__demo">{DEMO_NOTE}</p>}
      </div>
      <StatusTracker stages={STAGES.map(({ title }) => ({ title }))} current={stage ?? -1} />
      <PrimaryButton onClick={leave}>חזרה למסך הראשי</PrimaryButton>
      {/* לפני שהמטבח מתחיל עוד אפשר להתחרט */}
      {!stage && (
        <div ref={cancel}>
          <SecondaryButton blocked={cancelling === 'wait'} onClick={cancelSend}>{cancelling === 'wait' ? 'מבטלים' : 'ביטול השליחה'}</SecondaryButton>
          {cancelling === 'slow' && <p className="hero__demo" role="status">הביטול עוד לא הגיע למטבח. בדקו את החיבור.</p>}
        </div>
      )}
      {canSimulate && !simulated && <LinkButton onClick={() => dispatch({ type: 'simulate', at: Date.now() })}>להמשיך בהדמיה, בלי מטבח</LinkButton>}
      <Bon state={state} />
    </div>
  );
}
