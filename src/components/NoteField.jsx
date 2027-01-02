import { useId } from 'react';
import { NOTE_MAX } from '../data/menu.js';
import { isNoteTrimmed } from '../kitchen/order.js';
import './NoteField.css';

export default function NoteField({ value, onChange }) {
  const id = useId();
  return (
    <div className="note">
      <label className="note__label" htmlFor={id}>הערה למטבח, לא חובה</label>
      <textarea id={id} aria-describedby={`${id}-hint`} className="note__input" rows={2} maxLength={NOTE_MAX} value={value} onChange={(e) => onChange(e.target.value)} />
      <p className="note__hint" id={`${id}-hint`}>ההערה מוצגת במסך המטבח. בלי שמות וטלפונים.</p>
      <p className="note__blocked" role="status">{isNoteTrimmed(value) && 'קישורים, טלפונים ומיילים לא יישלחו למטבח. שאר ההערה תישלח.'}</p>
    </div>
  );
}
