import { useRef } from 'react';
import Pressable from './Pressable.jsx';
import { useRowScroll } from './useRowScroll.js';
import './DateChips.css';

export default function DateChips({ days, value, onChange }) {
  const ref = useRef(null);
  useRowScroll(ref, value);
  return (
    <div className="dates" ref={ref} role="radiogroup" aria-label="תאריך">
      {days.map((day) => (
        <Pressable key={day.index} className={`dates__chip ${value === day.index ? 'is-selected' : ''}`} role="radio" aria-checked={value === day.index} aria-label={day.long} onClick={() => onChange(day.index)}>
          <span className="dates__label">{day.label}</span>
          <span className="dates__date num">{day.short}</span>
        </Pressable>
      ))}
    </div>
  );
}
