import { Check, MapPin } from 'lucide-react';
import { branchPhotoOf } from '../data/branchPhotos.js';
import Pressable from './Pressable.jsx';
import './BranchCard.css';

export default function BranchCard({ branch, selected, tabbable, onSelect }) {
  const photo = branchPhotoOf(branch.id);
  return (
    <Pressable className={`branch ${selected ? 'is-selected' : ''}`} role="radio" aria-checked={selected} tabIndex={tabbable ? 0 : -1} onClick={onSelect}>
      {photo && <img className="branch__photo" src={photo} alt="" draggable="false" />}
      <span className="branch__name">{branch.name}</span>
      <span className="branch__location"><MapPin size={20} strokeWidth={1.75} aria-hidden="true" />{branch.location}</span>
      {selected && <span className="branch__check"><Check size={20} strokeWidth={1.75} aria-hidden="true" /></span>}
    </Pressable>
  );
}
