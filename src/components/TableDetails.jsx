import { branchById, DAYS, formatGuests } from '../state/selectors.js';
import LinkButton from './LinkButton.jsx';

export default function TableDetails({ state, onChange, children }) {
  const rows = [
    ['סניף', branchById(state.branch).name, 'branch'],
    ['תאריך', DAYS[state.day].long, 'table'],
    ['שעה', state.time ?? 'לא נבחרה', 'table'],
    ['סועדים', formatGuests(state.guests), 'table'],
  ];
  return (
    <dl className="card">
      {rows.map(([label, value, screen]) => (
        <div className="row" key={label}>
          <dt>{label}</dt>
          <dd className="num">
            <span>{value}</span>
            {onChange && <LinkButton aria-label={`שינוי ${label}`} onClick={() => onChange(screen)}>שינוי</LinkButton>}
          </dd>
        </div>
      ))}
      {children}
    </dl>
  );
}
