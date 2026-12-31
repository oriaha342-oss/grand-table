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

// מי שסרק את הקוד בשולחן שולח בלחיצה אחת. מרחוק נוסף אישור אחד, שמגן על המסעדה מהזמנה שנזנחת.
// הכול הדמיה: אין שדה לכרטיס או לפרטים אישיים, ואסור להוסיף כזה בדף ציבורי
export default function SendOrder({ secondary = false }) {
  const { state, nav } = useApp();
  const { reduced } = useMotion();
  const place = useRef(null);
  const sheet = useRef(null);
  const [screen, setScreen] = useState(null); // המסך שהחלונית פתוחה מעליו
  const [open, setOpen] = useState(false);
  const sent = () => nav.replace('status', { kind: 'fade' });
  const direct = TEST_MODE || state.atTable;

  useEffect(() => setScreen(place.current.closest('main')), []);
  // מה שמתחת לחלונית לא נגיש כל עוד היא פתוחה, והפוקוס חוזר לכפתור
  useEffect(() => {
    if (!open) return undefined;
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
      <SendButton secondary={secondary} direct={!direct} onSent={direct ? sent : () => setOpen(true)} />
      {screen && createPortal(
        <AnimatePresence>
          {open && (
            <div className="sheet" key="sheet" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
              <m.div className="sheet__shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={duration} onClick={() => setOpen(false)} />
              <m.div className="sheet__panel" ref={sheet} role="dialog" aria-modal="true" aria-labelledby="sheet-title" aria-describedby="sheet-terms" initial={slide} animate={{ y: 0, opacity: 1 }} exit={slide} transition={duration}>
                <h2 className="sheet__title" id="sheet-title" tabIndex={-1} data-landing>שהאוכל יהיה מוכן כשתגיעו?</h2>
                <p id="sheet-terms">עכשיו לא יורד כסף. נחייב <Price value={cartTotal(state.cart)} /> רק אם המטבח הכין ולא הגעתם עד {arriveBy(state.time)}.</p>
                <p className="sheet__card"><CreditCard size={20} strokeWidth={1.75} aria-hidden="true" /><span>כרטיס לדוגמה</span><span className="sheet__demo">הדמיה, בלי סליקה</span></p>
                <SendButton label="אישור ושליחה" onSent={sent} />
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
