import { GUESTS } from '../data/menu.js';
import { formatGuests } from '../state/selectors.js';
import QuantityControl from './QuantityControl.jsx';
import './GuestStepper.css';

export default function GuestStepper({ value, onChange }) {
  return (
    <div className="guests">
      <span className="guests__label">{formatGuests(value)}</span>
      <QuantityControl value={value} min={GUESTS.min} max={GUESTS.max} onChange={onChange} lessLabel="סועד אחד פחות" moreLabel="סועד אחד יותר" />
    </div>
  );
}
