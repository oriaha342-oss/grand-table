import { AnimatePresence, m, useIsPresent, useReducedMotion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { DUR, t } from '../motion/config.js';
import './ScreenTransition.css';

// ב-RTL קדימה הוא שמאלה: המסך החדש נכנס משמאל והקודם זז ימינה ונמוג
const variants = {
  initial: ({ kind, reduced }) => {
    if (kind === 'instant') return { opacity: 1, x: 0 };
    if (reduced || kind === 'fade') return { opacity: 0, x: 0 };
    return kind === 'forward' ? { x: '-100%', opacity: 1, zIndex: 2 } : { x: '30%', opacity: 0, zIndex: 1 };
  },
  animate: ({ kind, reduced }) => ({ x: 0, opacity: 1, transition: timing(kind, reduced) }),
  exit: ({ kind, reduced }) => {
    const transition = timing(kind, reduced);
    if (reduced || kind === 'fade' || kind === 'instant') return { opacity: 0, transition };
    return kind === 'forward' ? { x: '30%', opacity: 0, zIndex: 1, transition } : { x: '-100%', opacity: 1, zIndex: 2, transition };
  },
};

function timing(kind, reduced) {
  if (kind === 'instant') return { duration: 0 };
  if (reduced) return { duration: DUR.reduced };
  return t(kind === 'back' ? DUR.back : DUR.forward);
}

function Layer({ children, custom, ...rest }) {
  const present = useIsPresent();
  const ref = useRef(null);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      // מסך שנפתח באמצע מתחיל שם גם במקלדת
      const start = ref.current?.querySelector('[data-start]') ?? ref.current?.querySelector('[data-heading]');
      start?.focus({ preventScroll: true });
    }
  }, []);
  return (
    <m.main ref={ref} className="screen-layer" inert={!present} custom={custom} variants={variants} initial="initial" animate="animate" exit="exit" {...rest}>
      {children}
    </m.main>
  );
}

export default function ScreenTransition({ id, kind, children }) {
  const custom = { kind, reduced: useReducedMotion() };
  // במסך ששוחזר אחרי רענון initial={false} היה מבטל גם את אנימציית השליחה, והשליחה לא הייתה מסתיימת
  return (
    <AnimatePresence custom={custom} initial={kind === 'instant'}>
      <Layer key={id} custom={custom}>{children}</Layer>
    </AnimatePresence>
  );
}
