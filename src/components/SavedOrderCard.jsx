import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { branchById, cartCount, cartLines, cartTotal, DAYS, formatDishes, formatGuests } from '../state/selectors.js';
import DishName from './DishName.jsx';
import LinkButton from './LinkButton.jsx';
import Pressable from './Pressable.jsx';
import Price from './Price.jsx';
import './SavedOrderCard.css';

// שורה רגועה ברשימה: שם, תקציר ומחיר, ופעולה שקטה אחת. המנות נפתחות בלחיצה על השם
export default function SavedOrderCard({ order, day, onChoose }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <li className="saved">
      <h2 className="saved__head">
        <Pressable className="saved__toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <span className="saved__title">{order.title}<ChevronDown className="saved__chevron" size={20} strokeWidth={1.75} aria-hidden="true" /></span>
          <span className="saved__when">{[DAYS[day].label, order.time, formatDishes(cartCount(order.cart))].join(' · ')}</span>
        </Pressable>
      </h2>
      <div className="saved__side">
        <Price value={cartTotal(order.cart)} className="saved__price" />
        <LinkButton aria-label={`להזמין שוב: ${order.title}`} onClick={onChoose}>להזמין שוב</LinkButton>
      </div>
      <div className="saved__more" id={id} hidden={!open}>
        <p className="saved__when">{`${branchById(order.branch).name} · ${formatGuests(order.guests)}`}</p>
        <ul>
          {cartLines(order.cart).map(({ dish, qty }) => <li key={dish.id}><DishName dish={dish} />{qty > 1 && ` × ${qty}`}</li>)}
        </ul>
      </div>
    </li>
  );
}
