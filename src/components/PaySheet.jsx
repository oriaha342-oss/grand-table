import { AnimatePresence, m } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { DUR, t, useMotion } from '../motion/config.js';
import LinkButton from './LinkButton.jsx';
import PayButtons from './PayButtons.jsx';
import './SendOrder.css';

const GUARD_MS = 600;

// חלונית אישור עם כפתורי תשלום, מעל המסך שממנו נפתחה. children הוא הכפתור שפותח אותה.
// הכול הדמיה: אין שדה לכרטיס או לפרטים אישיים, ואסור להוסיף כזה בדף ציבורי
export default function PaySheet({ open, onClose, title, terms, action, icon, onPaid, children }) {
  const { reduced } = useMotion();
  const place = useRef(null);
  const sheet = useRef(null);
  const openedAt = useRef(0); // לחיצה כפולה על הפתיחה לא תסגור את החלונית מיד
  const [screen, setScreen] = useState(null); // המסך שהחלונית פתוחה מעליו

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
      {children}
      {screen && createPortal(
        <AnimatePresence>
          {open && (
            <div className="sheet" key="sheet" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
              <m.div className="sheet__shade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={duration} onClick={() => performance.now() - openedAt.current > GUARD_MS && onClose()} />
              <m.div className="sheet__panel" ref={sheet} role="dialog" aria-modal="true" aria-labelledby="sheet-title" aria-describedby="sheet-terms sheet-demo" initial={slide} animate={{ y: 0, opacity: 1 }} exit={slide} transition={duration}>
                <h2 className="sheet__title" id="sheet-title" tabIndex={-1} data-landing>{title}</h2>
                <div className="sheet__terms" id="sheet-terms">{terms}</div>
                <p>{action}</p>
                <PayButtons icon={icon} onSent={onPaid} />
                <p className="sheet__demo" id="sheet-demo">הדמיה: לא תחויבו ולא יישמר אמצעי תשלום.</p>
                <LinkButton onClick={onClose}>לא עכשיו</LinkButton>
              </m.div>
            </div>
          )}
        </AnimatePresence>,
        screen,
      )}
    </div>
  );
}
