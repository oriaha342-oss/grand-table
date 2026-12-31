import { Check, MapPin } from 'lucide-react';
import { BRANCH_PHOTOS } from '../data/sushiPhotos.js';
import Pressable from './Pressable.jsx';
import './BranchCard.css';

export default function BranchCard({ branch, selected, tabbable, onSelect }) {
  return (
    <Pressable className={`branch ${selected ? 'is-selected' : ''}`} role="radio" aria-checked={selected} tabIndex={tabbable ? 0 : -1} onClick={onSelect}>
      <img className="branch__photo" src={BRANCH_PHOTOS[branch.id]} alt="" draggable="false" />
      <span className="branch__name">{branch.name}</span>
      <span className="branch__location"><MapPin size={20} strokeWidth={1.75} aria-hidden="true" />{branch.location}</span>
      <span className="branch__badge">{branch.badge}</span>
      {selected && <span className="branch__check"><Check size={20} strokeWidth={1.75} aria-hidden="true" /></span>}
    </Pressable>
  );
}
