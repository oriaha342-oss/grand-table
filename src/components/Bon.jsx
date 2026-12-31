import { useRef } from 'react';
import { ORDER_NUMBER } from '../data/menu.js';
import { branchById, cartLines, cartTotal, DAYS, formatGuests } from '../state/selectors.js';
import Price from './Price.jsx';
import './Bon.css';

export default function Bon({ state: live }) {
  // בחזרה לפתיחה ההזמנה מתאפסת בזמן שהמסך הזה עוד נמוג: הבון ממשיך להציג את מה שהיה בו
  const shown = useRef(live);
  if (live.approved) shown.current = live;
  const state = shown.current;
  return (
    <section className="bon" aria-label="ההזמנה שלכם">
      <div className="bon__paper">
        <h2 className="bon__when num">{DAYS[state.day].label}, {state.time}</h2>
        <p className="bon__where">{`${branchById(state.branch).name}, ${formatGuests(state.guests)}`}</p>
        <ul className="bon__dishes">
          {cartLines(state.cart).map(({ dish, qty }) => (
            <li className="bon__dish" key={dish.id}>
              <span className="bon__qty num">{qty}</span>
              <span className="bon__name">{dish.name}</span>
              <Price value={dish.price * qty} className="bon__price" />
            </li>
          ))}
        </ul>
        {state.note.trim() && <p className="bon__note">{`הערה: ${state.note.trim()}`}</p>}
        <p className="bon__foot">
          <span>הזמנה <bdi className="num">{ORDER_NUMBER}</bdi></span>
          <Price value={cartTotal(state.cart)} className="bon__total" />
        </p>
      </div>
    </section>
  );
}
