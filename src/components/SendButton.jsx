import { m } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { ChefHat } from 'lucide-react';
import { DUR, t, useMotion } from '../motion/config.js';
import PrimaryButton from './PrimaryButton.jsx';
import SecondaryButton from './SecondaryButton.jsx';
import './SendButton.css';

const GUARD_MS = 600;

// הכפתור מתכווץ לעיגול, ואז מסך הסטטוס מחליף אותו
export default function SendButton({ onSent, label = 'שלחו למטבח', secondary = false }) {
  const { reduced } = useMotion();
  const Button = secondary ? SecondaryButton : PrimaryButton;
  const [sending, setSending] = useState(false);
  // לחיצה כפולה מהמסך הקודם לא תשלח בטעות
  const shownAt = useRef(0);
  useEffect(() => void (shownAt.current = performance.now()), []);
  const send = () => performance.now() - shownAt.current > GUARD_MS && (reduced ? onSent() : setSending(true));
  return (
    <div className="send">
      {sending ? (
        <m.div className="send__shape" initial={{ width: '100%' }} animate={{ width: 'var(--button-h)' }} transition={t(DUR.send)} onAnimationComplete={onSent}>
          <ChefHat size={24} strokeWidth={1.75} aria-hidden="true" />
        </m.div>
      ) : (
        <Button onClick={send}>{label}</Button>
      )}
    </div>
  );
}
