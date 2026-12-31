import Pressable from './Pressable.jsx';
import './TimeSlotGrid.css';

export default function TimeSlotGrid({ groups, value, onChange }) {
  return (
    <div className="slot-groups" role="radiogroup" aria-label="שעה">
      {groups.map(({ title, slots }) => (
        <div key={title} role="group" aria-label={title}>
          <h2 className="slots__title">{title}</h2>
          <div className="slots">
            {slots.map(({ time, full }) => (
              <Pressable key={time} className={`slots__slot ${value === time ? 'is-selected' : ''}`} role="radio" aria-checked={value === time} disabled={full} onClick={() => onChange(time)}>
                <span className="slots__time num">{time}</span>
                {full && <span className="slots__note">מלא</span>}
              </Pressable>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
