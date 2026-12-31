import { useId } from 'react';
import { formatPhone, PHONE_DIGITS } from '../data/club.js';
import './PhoneField.css';

export default function PhoneField({ label, value, onChange, errorId }) {
  const id = useId();
  return (
    <div className="phone">
      <label className="phone__label" htmlFor={id}>{label}</label>
      <input
        id={id}
        className="phone__input num"
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        placeholder="050-0000000"
        aria-invalid={errorId ? true : undefined}
        aria-describedby={errorId}
        value={formatPhone(value)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, PHONE_DIGITS))}
      />
    </div>
  );
}
