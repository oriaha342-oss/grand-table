import { useId } from 'react';
import { formatPhone, PHONE_DIGITS } from '../data/club.js';
import './PhoneField.css';

export default function PhoneField({ label, hint, value, onChange, errorId }) {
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
        aria-invalid={errorId ? true : undefined}
        aria-describedby={[`${id}-hint`, errorId].filter(Boolean).join(' ')}
        value={formatPhone(value)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, PHONE_DIGITS))}
      />
      <p className="phone__hint" id={`${id}-hint`}>{hint}</p>
    </div>
  );
}
