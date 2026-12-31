import { useId } from 'react';
import { NOTE_MAX } from '../data/menu.js';
import './NoteField.css';

export default function NoteField({ value, onChange }) {
  const id = useId();
  return (
    <div className="note">
      <label className="note__label" htmlFor={id}>הערה למטבח, לא חובה</label>
      <textarea id={id} className="note__input" rows={2} maxLength={NOTE_MAX} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
