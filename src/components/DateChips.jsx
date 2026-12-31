import { useRef } from 'react';
import Pressable from './Pressable.jsx';
import RadioGroup from './RadioGroup.jsx';
import { useRowScroll } from './useRowScroll.js';
import './DateChips.css';

export default function DateChips({ days, value, onChange }) {
  const ref = useRef(null);
  useRowScroll(ref, value);
  return (
    <RadioGroup className="dates" ref={ref} label="תאריך">
      {days.map((day) => (
        <Pressable key={day.index} className={`dates__chip ${value === day.index ? 'is-selected' : ''}`} role="radio" aria-checked={value === day.index} tabIndex={day.index === (value ?? 0) ? 0 : -1} aria-label={day.spoken} onClick={() => onChange(day.index)}>
          <span className="dates__label">{day.label}</span>
          <span className="dates__date num">{day.short}</span>
        </Pressable>
      ))}
    </RadioGroup>
  );
}
