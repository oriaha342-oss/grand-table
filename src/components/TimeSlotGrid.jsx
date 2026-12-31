import Pressable from './Pressable.jsx';
import './TimeSlotGrid.css';

export default function TimeSlotGrid({ slots, value, onChange }) {
  return (
    <div className="slots" role="radiogroup" aria-label="שעה">
      {slots.map(({ time, full, lunch }) => {
        const note = full ? 'מלא' : lunch ? 'עסקית' : null;
        return (
          <Pressable key={time} className={`slots__slot ${value === time ? 'is-selected' : ''}`} role="radio" aria-checked={value === time} disabled={full} onClick={() => onChange(time)}>
            <span className="slots__time num">{time}</span>
            {note && <span className={`slots__note ${full ? '' : 'slots__note--lunch'}`}>{note}</span>}
          </Pressable>
        );
      })}
    </div>
  );
}
