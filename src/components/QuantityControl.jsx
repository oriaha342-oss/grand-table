import { Minus, Plus } from 'lucide-react';
import Pressable from './Pressable.jsx';
import './QuantityControl.css';

export default function QuantityControl({ value, min = 0, max = 99, onChange, lessLabel, moreLabel }) {
  return (
    <span className="quantity">
      <Pressable className="quantity__button" aria-label={lessLabel} disabled={value <= min} onClick={() => onChange(-1)}><Minus size={20} strokeWidth={1.75} aria-hidden="true" /></Pressable>
      <span className="quantity__value num">{value}</span>
      <Pressable className="quantity__button" aria-label={moreLabel} disabled={value >= max} onClick={() => onChange(1)}><Plus size={20} strokeWidth={1.75} aria-hidden="true" /></Pressable>
    </span>
  );
}
