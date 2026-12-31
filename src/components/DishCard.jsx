import { AnimatePresence, m } from 'framer-motion';
import { Plus } from 'lucide-react';
import { DUR, useMotion } from '../motion/config.js';
import { photoOf } from '../data/dishPhotos.js';
import Pressable from './Pressable.jsx';
import Price from './Price.jsx';
import QuantityControl from './QuantityControl.jsx';
import './DishCard.css';

export default function DishCard({ dish, qty, onChange }) {
  const { enter } = useMotion();
  const photo = photoOf(dish.id);
  return (
    <li className="dish">
      {photo && <img className="dish__photo" src={photo} alt="" loading="lazy" />}
      <div className="dish__body">
        <h3 className="dish__name">
          {dish.name}
          {dish.tags.includes('house') && <span className="dish__badge">מומלץ</span>}
        </h3>
        {dish.desc && <p className="dish__desc">{dish.desc}</p>}
        <div className="dish__foot">
          <Price value={dish.price} className="dish__price" />
          <AnimatePresence mode="popLayout" initial={false}>
            {qty > 0 ? (
              <m.span key="count" className="dish__control" {...enter({ scale: 0.8 }, DUR.add)}>
                <QuantityControl value={qty} onChange={onChange} lessLabel={`להפחית ${dish.name}`} moreLabel={`להוסיף עוד ${dish.name}`} />
              </m.span>
            ) : (
              <m.span key="add" className="dish__control" {...enter({ scale: 0.8 }, DUR.add)}>
                <Pressable className="dish__add" aria-label={`להוסיף ${dish.name}`} onClick={() => onChange(1)}><Plus size={24} strokeWidth={1.75} aria-hidden="true" /></Pressable>
              </m.span>
            )}
          </AnimatePresence>
        </div>
      </div>
    </li>
  );
}
