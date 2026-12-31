import { m, useReducedMotion } from 'framer-motion';
import { DUR, TAP_SCALE, t } from '../motion/config.js';

// בסיס לכל אזור לחיץ: תגובת לחיצה אחידה. blocked: חסום אבל נשאר בפוקוס
export default function Pressable({ className = '', disabled, blocked, onClick, children, ...rest }) {
  const reduced = useReducedMotion();
  return (
    <m.button type="button" className={className} disabled={disabled} aria-disabled={blocked || undefined} onClick={blocked ? undefined : onClick} whileTap={disabled || blocked || reduced ? undefined : { scale: TAP_SCALE }} transition={t(DUR.tap)} {...rest}>
      {children}
    </m.button>
  );
}
