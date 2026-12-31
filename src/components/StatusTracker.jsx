import { m } from 'framer-motion';
import { Check } from 'lucide-react';
import { DUR, useMotion } from '../motion/config.js';
import './StatusTracker.css';

export default function StatusTracker({ stages, current }) {
  const { reduced } = useMotion();
  const finished = current === stages.length - 1;
  return (
    <ol className="tracker">
      {stages.map((stage, i) => {
        const done = i < current || finished;
        const active = i === current && !finished;
        return (
          <li key={stage.title} className={`tracker__stage ${done ? 'is-done' : active ? 'is-active' : ''}`} aria-current={i === current ? 'step' : undefined}>
            <span className="tracker__marker">
              {done && <Check size={20} strokeWidth={1.75} aria-hidden="true" />}
              {active && (
                <m.span
                  className="tracker__pulse"
                  animate={reduced ? undefined : { scale: [1, 1.5, 1], opacity: [1, 0.6, 1] }}
                  transition={{ duration: DUR.pulse, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
            </span>
            <div>
              <p className="tracker__title">{stage.title}</p>
              {(done || active) && stage.note && <p className="tracker__note">{stage.note}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
