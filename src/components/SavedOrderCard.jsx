import { branchById, cartLines, cartTotal, DAYS, formatGuests } from '../state/selectors.js';
import DishPlate from './DishPlate.jsx';
import Price from './Price.jsx';
import PrimaryButton from './PrimaryButton.jsx';
import './SavedOrderCard.css';

export default function SavedOrderCard({ order, day, onChoose }) {
  const lines = cartLines(order.cart);
  return (
    <section className="saved" aria-label={order.title}>
      <div className="saved__head">
        <h2 className="saved__title">{order.title}</h2>
        <Price value={cartTotal(order.cart)} className="saved__price" />
      </div>
      <p className="saved__when">{[branchById(order.branch).name, DAYS[day].label, order.time, formatGuests(order.guests)].join(' · ')}</p>
      <ul className="saved__dishes">
        {lines.map(({ dish, qty }) => (
          <li key={dish.id} className="saved__dish"><DishPlate dish={dish} size="sm" /><span>{dish.name}{qty > 1 && ` × ${qty}`}</span></li>
        ))}
      </ul>
      <PrimaryButton aria-label={`להזמין שוב: ${order.title}`} onClick={onChoose}>להזמין שוב</PrimaryButton>
    </section>
  );
}
