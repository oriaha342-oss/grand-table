import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CreditCard } from 'lucide-react';
import { DUR, t, useMotion } from '../motion/config.js';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import { arriveBy, cartTotal } from '../state/selectors.js';
import LinkButton from './LinkButton.jsx';
import Price from './Price.jsx';
import SendButton from './SendButton.jsx';
import './SendOrder.css';

const GUARD_MS = 600;

// מי שסרק את הקוד בשולחן שולח בלחיצה אחת. מרחוק נוסף אישור אחד, שמגן על המסעדה מהזמנה שנזנחת.
// הכול הדמיה: אין שדה לכרטיס או לפרטים אישיים, ואסור להוסיף כזה בדף ציבורי
export default function SendOrder({ order, sendWindow, secondary = false, onSent }) {
  const { state } = useApp();
  const { reduced } = useMotion();
  const place = useRef(null);
  const sheet = useRef(null);
  const openedAt = useRef(0); // לחיצה כפולה על השליחה לא תסגור את החלונית מיד
  const [screen, setScreen] = useState(null); // המסך שהחלונית פתוחה מעליו
  const [open, setOpen] = useState(false);
  const direct = TEST_MODE || state.atTable;

  useEffect(() => setScreen(place.current.closest('main')), []);
  // מה שמתחת לחלונית לא נגיש כל עוד היא פתוחה, והפוקוס חוזר לכפתור
  useEffect(() => {
    if (!open) return undefined;
    openedAt.current = performance.now();
    const under = [...screen.children].filter((el) => !el.contains(sheet.current));
    under.forEach((el) => (el.inert = true));
    sheet.current.querySelector('h2').focus({ preventScroll: true });
    return () => {
      under.forEach((el) => (el.inert = false));
      place.current?.querySelector('button')?.focus({ preventScroll: true });
    };
  }, [open, screen]);

  const slide = reduced ? { opacity: 0 } : { y: '100%' };
  const duration = t(reduced ? DUR.reduced : DUR.forward);
  return (
    <div ref={place}>
      <SendButton sendWindow={sendWindow} secondary={secondary} direct={!direct} onSent={direct ? onSent : () => setOpen(true)} />
      {screen && createPortal(
        <AnimatePresence>
          {open && (
            <div className="sheet" key="sheet" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
              <m.div className="sheet__shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={duration} onClick={() => performance.now() - openedAt.current > GUARD_MS && setOpen(false)} />
              <m.div className="sheet__panel" ref={sheet} role="dialog" aria-modal="true" aria-labelledby="sheet-title" aria-describedby="sheet-terms" initial={slide} animate={{ y: 0, opacity: 1 }} exit={slide} transition={duration}>
                <h2 className="sheet__title" id="sheet-title" tabIndex={-1} data-landing>שהאוכל יהיה מוכן כשתגיעו?</h2>
                <p id="sheet-terms">עכשיו לא יורד כסף. נחייב <Price value={cartTotal(order.cart)} /> רק אם המטבח הכין ולא הגעתם עד {arriveBy(order.time)}.</p>
                <p className="sheet__card"><CreditCard size={20} strokeWidth={1.75} aria-hidden="true" /><span>כרטיס לדוגמה</span><span className="sheet__demo">הדמיה, בלי סליקה</span></p>
                <SendButton label="אישור ושליחה" onSent={onSent} />
                <LinkButton onClick={() => setOpen(false)}>לא עכשיו</LinkButton>
              </m.div>
            </div>
          )}
        </AnimatePresence>,
        screen,
      )}
    </div>
  );
}
