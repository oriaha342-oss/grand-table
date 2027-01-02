import { AnimatePresence, m } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { DUR, useMotion } from '../motion/config.js';
import { photoOf } from '../data/dishPhotos.js';
import DishName from './DishName.jsx';
import LinkButton from './LinkButton.jsx';
import Pressable from './Pressable.jsx';
import Price from './Price.jsx';
import QuantityControl from './QuantityControl.jsx';
import './DishCard.css';

export default function DishCard({ dish, qty, onChange, onBusiness }) {
  const { enter } = useMotion();
  const photo = photoOf(dish.id);
  const item = useRef(null);
  const swapped = useRef(false);
  // הכפתור שנלחץ מתחלף: הפוקוס עובר למחליף ולא הולך לאיבוד
  useEffect(() => {
    if (!swapped.current) return;
    swapped.current = false;
    item.current.querySelector(qty > 0 ? '.quantity__button:last-child' : '.dish__add')?.focus({ preventScroll: true });
  }, [qty]);
  const change = (delta) => {
    swapped.current = qty === 0 || qty + delta === 0;
    onChange(delta);
  };
  return (
    <li className={`dish ${photo ? 'dish--lead' : ''}`} ref={item}>
      {photo && <img className="dish__photo" src={photo} alt="" loading="lazy" />}
      <div className="dish__body">
        <h3 className="dish__name">
          <span><DishName dish={dish} /></span>
          {dish.tags.includes('house') && <span className="dish__badge">מומלץ</span>}
        </h3>
        {dish.desc && <p className="dish__desc">{dish.desc}</p>}
        <Price value={dish.price} className="dish__price" />
        {onBusiness && <LinkButton className="dish__same" aria-label={`באותו מחיר, עם ראשונה: עסקית ${dish.name}`} onClick={(e) => onBusiness(e.detail === 0)}>באותו מחיר, עם ראשונה</LinkButton>}
      </div>
      <div className="dish__side">
        <AnimatePresence mode="popLayout" initial={false}>
            {qty > 0 ? (
              <m.span key="count" className="dish__control" {...enter({ scale: 0.8 }, DUR.add)}>
                <QuantityControl value={qty} onChange={change} lessLabel={`להפחית ${dish.name}`} moreLabel={`להוסיף עוד ${dish.name}`} />
              </m.span>
            ) : (
              <m.span key="add" className="dish__control" {...enter({ scale: 0.8 }, DUR.add)}>
                <Pressable className="dish__add" aria-label={`להוסיף ${dish.name}`} onClick={() => change(1)}><Plus size={24} strokeWidth={1.75} aria-hidden="true" /></Pressable>
              </m.span>
            )}
          </AnimatePresence>
        </div>
    </li>
  );
}
