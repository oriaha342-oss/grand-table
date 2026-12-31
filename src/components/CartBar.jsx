import { m } from 'framer-motion';
import { BUMP, DUR, t, useMotion } from '../motion/config.js';
import { formatDishes } from '../state/selectors.js';
import Price from './Price.jsx';
import PrimaryButton from './PrimaryButton.jsx';
import './CartBar.css';

export default function CartBar({ count, total, onContinue }) {
  const { reduced, enter } = useMotion();
  return (
    <m.div className="bottombar cartbar" {...enter({ y: '100%' }, DUR.add)}>
      <m.p key={count} className="cartbar__count" initial={false} animate={reduced ? undefined : { scale: BUMP }} transition={t(DUR.add)}>
        {formatDishes(count)} · <Price value={total} />
      </m.p>
      <span className="cartbar__action"><PrimaryButton onClick={onContinue}>לסיכום</PrimaryButton></span>
    </m.div>
  );
}
