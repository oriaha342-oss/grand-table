import { useReducedMotion } from 'framer-motion';

export const EASE = [0.2, 0.8, 0.2, 1];
export const DUR = { forward: 0.28, back: 0.24, tap: 0.1, add: 0.18, rec: 0.24, recDelay: 0.15, seal: 0.6, send: 0.4, fly: 0.4, tab: 0.28, jump: 0.4, pulse: 1.5, roll: 1.8, reduced: 0.12 };
// המאקי נכנס מימין ומתגלגל שמאלה עד מרכז המסך. הסיבוב תואם למרחק, כדי שלא ייראה כמחליק
export const ROLL = {
  ease: [0.16, 0.7, 0.3, 1],
  start: (width) => {
    const x = Math.min(width, 480) / 2 + 60;
    return { x, rotate: (x / (Math.PI * 88)) * 360 };
  },
};
export const RISE = 12;
export const TAP_SCALE = 0.97;
export const BUMP = [1, 1.15, 1];

// החלקה על רשימת המנות. הסדר מימין לשמאל, ולכן הלשונית שמימין היא הקודמת.
// כדי שהכיוון יעקוב אחרי האצבע כמו בגלריה, החליפו בין 1- ל-1
export const SWIPE_STEP = { right: -1, left: 1 };
export const SWIPE = { distance: 60, ratio: 1.8, maxMs: 700, edge: 24 };

export const t = (duration, extra) => ({ duration, ease: EASE, ...extra });

// מחזיר מעבר רגיל, או עמעום קצר כשהמשתמש ביקש תנועה מופחתת
export function useMotion() {
  const reduced = useReducedMotion();
  return {
    reduced,
    enter: (from, duration, extra) =>
      reduced
        ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: DUR.reduced } }
        : { initial: { opacity: 0, ...from }, animate: { opacity: 1, x: 0, y: 0, scale: 1 }, exit: { opacity: 0, ...from }, transition: t(duration, extra) },
  };
}
