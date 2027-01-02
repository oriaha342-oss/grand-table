import Pressable from './Pressable.jsx';
import RadioGroup from './RadioGroup.jsx';
import './TimeSlotGrid.css';

export default function TimeSlotGrid({ groups, value, onChange }) {
  const entry = value ?? groups.flatMap((g) => g.slots).find((s) => !s.full)?.time;
  return (
    <RadioGroup className="slot-groups" label="שעה">
      {groups.map(({ title, slots, lunch, extra }) => (
        <div key={title} role="group" aria-label={title}>
          <h2 className="slots__title">{title}</h2>
          <div className="slots">
            {slots.map(({ time, full }) => (
              <Pressable key={time} className={`slots__slot ${value === time ? 'is-selected' : ''}`} role="radio" aria-checked={value === time} tabIndex={time === entry ? 0 : -1} disabled={full} onClick={() => onChange(time)}>
                <span className="slots__time num">{time}</span>
                {lunch && !full && <span className="slots__mark" aria-hidden="true" />}
                {full && <span className="slots__note">מלא</span>}
              </Pressable>
            ))}
          </div>
          {extra}
        </div>
      ))}
    </RadioGroup>
  );
}
