import { m } from 'framer-motion';
import { useState } from 'react';
import { ChefHat } from 'lucide-react';
import { DUR, t, useMotion } from '../motion/config.js';
import PrimaryButton from './PrimaryButton.jsx';
import './SendButton.css';

// הכפתור מתכווץ לעיגול, ואז מסך הסטטוס מחליף אותו
export default function SendButton({ onSent }) {
  const { reduced } = useMotion();
  const [sending, setSending] = useState(false);
  const send = () => (reduced ? onSent() : setSending(true));
  return (
    <div className="send">
      {sending ? (
        <m.div className="send__shape" initial={{ width: '100%' }} animate={{ width: 'var(--button-h)' }} transition={t(DUR.send)} onAnimationComplete={onSent}>
          <ChefHat size={24} strokeWidth={1.75} aria-hidden="true" />
        </m.div>
      ) : (
        <PrimaryButton onClick={send}>שלחו למטבח</PrimaryButton>
      )}
    </div>
  );
}
