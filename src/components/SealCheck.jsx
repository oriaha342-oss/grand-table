import { m } from 'framer-motion';
import { DUR, t, useMotion } from '../motion/config.js';
import './SealCheck.css';

export default function SealCheck() {
  const { reduced } = useMotion();
  const from = (v) => (reduced ? false : v);
  return (
    <svg className="seal" viewBox="0 0 88 88" aria-hidden="true">
      <m.circle className="seal__disc" cx="44" cy="44" r="44" initial={from({ scale: 0 })} animate={{ scale: 1 }} transition={t(DUR.seal / 2)} />
      <m.path className="seal__tick" d="M27 45 L39 57 L62 33" initial={from({ pathLength: 0, opacity: 0 })} animate={{ pathLength: 1, opacity: 1 }} transition={t(DUR.seal / 2, { delay: DUR.seal / 2 })} />
    </svg>
  );
}
