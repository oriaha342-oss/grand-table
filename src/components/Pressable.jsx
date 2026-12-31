import { m, useReducedMotion } from 'framer-motion';
import { DUR, TAP_SCALE, t } from '../motion/config.js';

// בסיס לכל אזור לחיץ: תגובת לחיצה אחידה
export default function Pressable({ className = '', disabled, children, ...rest }) {
  const reduced = useReducedMotion();
  return (
    <m.button type="button" className={className} disabled={disabled} whileTap={disabled || reduced ? undefined : { scale: TAP_SCALE }} transition={t(DUR.tap)} {...rest}>
      {children}
    </m.button>
  );
}
