import { m } from 'framer-motion';
import { useState } from 'react';
import { DUR, ROLL, useMotion } from '../motion/config.js';
import './RollingMaki.css';

// גרגירי האורז: טבעת קבועה, כדי שהסיבוב ייראה
const GRAINS = Array.from({ length: 14 }, (_, i) => (i * 360) / 14);

// ההזמנה נשלחה למטבח: מאקי אחד מתגלגל פעם אחת, נעצר מעל הכותרת ונשאר שם. קישוט בלבד, ולכן מוסתר מקורא מסך
export default function RollingMaki({ still = false }) {
  const { reduced } = useMotion();
  const [from] = useState(() => ROLL.start(window.innerWidth));
  const move = still ? {} : reduced
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: DUR.reduced } }
    : { initial: { x: from.x, rotate: from.rotate }, animate: { x: 0, rotate: 0 }, transition: { duration: DUR.roll, ease: ROLL.ease } };
  return (
    <div className="maki" aria-hidden="true">
      <m.svg className="maki__piece" viewBox="0 0 96 96" {...move}>
        <circle className="maki__nori" cx="48" cy="48" r="46" />
        <circle className="maki__rice" cx="48" cy="48" r="40" />
        <g className="maki__grain">
          {GRAINS.map((a, i) => <ellipse key={a} cx="48" cy={i % 2 ? 14 : 18} rx="4" ry="1.8" transform={`rotate(${a} 48 48) rotate(${i % 3 ? 24 : -20} 48 16)`} />)}
        </g>
        <circle className="maki__inner" cx="48" cy="48" r="24" />
        <path className="maki__salmon" d="M29 42c2-10 11-16 20-16 8 0 14 4 17 10-10-1-25 2-37 6z" />
        <path className="maki__stripe" d="M37 36c2-3 4-5 7-6M47 34c1-2 3-4 5-5M56 33c1-1 2-2 3-3" />
        <path className="maki__avocado" d="M27 48c8-4 15-5 21-5v26c-12 0-21-9-21-21z" />
        <path className="maki__cucumber" d="M52 42c6-1 13-1 17 0 3 14-6 26-17 27z" />
        <path className="maki__core" d="M57 48h7M57 54h6M57 60h3" />
      </m.svg>
      {!reduced && <m.span className="maki__shadow" initial={still ? false : { x: from.x }} animate={{ x: 0 }} transition={{ duration: DUR.roll, ease: ROLL.ease }} />}
    </div>
  );
}
