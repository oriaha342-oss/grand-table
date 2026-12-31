import { Check, MapPin } from 'lucide-react';
import Pressable from './Pressable.jsx';
import './BranchCard.css';

export default function BranchCard({ branch, selected, tabbable, onSelect }) {
  return (
    <Pressable className={`branch ${selected ? 'is-selected' : ''}`} role="radio" aria-checked={selected} tabIndex={tabbable ? 0 : -1} onClick={onSelect}>
      <span className="branch__name">{branch.name}</span>
      <span className="branch__location"><MapPin size={20} strokeWidth={1.75} aria-hidden="true" />{branch.location}</span>
      <span className="branch__badge">{branch.badge}</span>
      {selected && <span className="branch__check"><Check size={20} strokeWidth={1.75} aria-hidden="true" /></span>}
    </Pressable>
  );
}
