import { m } from 'framer-motion';
import { useEffect, useId, useRef, useState } from 'react';
import { ChefHat } from 'lucide-react';
import { DUR, t, useMotion } from '../motion/config.js';
import { useApp } from '../state/AppContext.jsx';
import Pressable from './Pressable.jsx';
import './Button.css';
import './SendButton.css';

const GUARD_MS = 600;
const HINTS = { early: 'אפשר לשלוח החל משעה לפני ההזמנה', passed: 'מועד ההזמנה עבר' };

// הכפתור מתכווץ לעיגול, ואז מסך הסטטוס מחליף אותו
export function SendShape({ icon: Icon = ChefHat, onSent }) {
  return (
    <m.div className="send__shape" initial={{ width: '100%' }} animate={{ width: 'var(--button-h)' }} transition={t(DUR.send)} onAnimationComplete={onSent}>
      <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
    </m.div>
  );
}

// direct: עובר ישר למסך הבא, בלי האנימציה, כי ההזמנה עוד לא נשלחה
export default function SendButton({ onSent, sendWindow, secondary = false, direct = false }) {
  const { dispatch } = useApp();
  const { reduced } = useMotion();
  const [sending, setSending] = useState(false);
  const hint = HINTS[sendWindow];
  const hintId = useId();
  // לחיצה כפולה מהמסך הקודם, או לחיצה בדיוק כשהשליחה נפתחת, לא תשלח בטעות
  const shownAt = useRef(0);
  const previous = useRef(sendWindow);
  useEffect(() => {
    shownAt.current = performance.now();
    if (previous.current === 'early' && sendWindow === 'open') dispatch({ type: 'say', text: 'אפשר לשלוח למטבח' });
    previous.current = sendWindow;
  }, [sendWindow, dispatch]);
  const send = () => performance.now() - shownAt.current > GUARD_MS && (reduced || direct ? onSent() : setSending(true));
  return (
    <div className="send">
      {sending ? (
        <SendShape onSent={onSent} />
      ) : (
        <Pressable className={`button ${secondary || hint ? 'button--secondary' : 'button--primary'}`} blocked={Boolean(hint)} aria-describedby={hint ? hintId : undefined} onClick={send}>שלחו למטבח</Pressable>
      )}
      {hint && !sending && <p className="send__hint" id={hintId}>{hint}</p>}
    </div>
  );
}
