import { useEffect, useRef, useState } from 'react';
import Bon from '../components/Bon.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import RollingMaki from '../components/RollingMaki.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import StatusTracker from '../components/StatusTracker.jsx';
import { KITCHEN } from '../data/menu.js';
import { STAGES } from '../data/stages.js';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import { useStage } from '../state/useStage.js';
import './screens.css';

const GUARD_MS = 600;
const JUST_SENT_MS = 1500;
const DEMO_NOTE = 'הדמיה: לא חויבתם ולא נשמר אמצעי תשלום.';

export default function Status() {
  const { state, dispatch, nav } = useApp();
  const [sentAt] = useState(state.sentAt);
  // מי שחזר מהכרטיס כבר ראה את המאקי מתגלגל
  const [justSent] = useState(() => Date.now() - sentAt < JUST_SENT_MS);
  const stage = useStage(sentAt);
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
  const last = stage === STAGES.length - 1;
  useEffect(() => {
    dispatch({ type: 'say', text: last ? STAGES[stage].note : STAGES[stage].title });
  }, [stage, last, dispatch]);
  // לחיצה נוספת על "שלחו למטבח" לא תסיים את ההזמנה בטעות
  const shownAt = useRef(0);
  useEffect(() => void (shownAt.current = performance.now()), []);
  // הזמנה שעוד בהכנה ממשיכה להופיע בכרטיס. אחרי שראו שהיא מוכנה היא הסתיימה
  const leave = () => {
    if (performance.now() - shownAt.current <= GUARD_MS) return;
    if (TEST_MODE || last) nav.home();
    else nav.leave();
  };
  return (
    <div className="body body--safe stack">
      <div className="hero top-safe">
        <RollingMaki still={!justSent} />
        <h1 className="hero__title" ref={heading} tabIndex={-1} data-heading>{STAGES[stage].title}</h1>
        <p className="hero__note">{last ? STAGES[stage].note : `זמן הכנה: ${KITCHEN.estimate}`}</p>
        {demoPaid && <p className="hero__demo">{DEMO_NOTE}</p>}
      </div>
      <StatusTracker stages={STAGES.map(({ title }) => ({ title }))} current={stage} />
      <PrimaryButton onClick={leave}>חזרה למסך הראשי</PrimaryButton>
      {/* לפני שהמטבח מתחיל עוד אפשר להתחרט */}
      {stage === 0 && <div ref={cancel}><SecondaryButton onClick={() => nav.replace('waiting', { kind: 'back' })}>ביטול השליחה</SecondaryButton></div>}
      <Bon state={state} />
    </div>
  );
}
