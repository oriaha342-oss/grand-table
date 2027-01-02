import { kitchenNote, orderNumber } from '../kitchen/order.js';
import { branchById, cancelBy, cartLines, cartTotal, DAYS, depositOf, formatGuests, formatPrice, isTableOnly } from '../state/selectors.js';
import { useApproved } from '../state/useApproved.js';
import DishName from './DishName.jsx';
import Price from './Price.jsx';
import './Bon.css';

export default function Bon({ state: live }) {
  const state = useApproved(live);
  const bare = isTableOnly(state);
  return (
    <section className="bon" aria-label="ההזמנה שלכם">
      <div className="bon__paper">
        <h2 className="bon__when num">{DAYS[state.day].label}, {state.time}</h2>
        <p className="bon__where">{`${branchById(state.branch).name}, ${formatGuests(state.guests)}`}</p>
        {bare ? <p className="bon__dishes bon__deposit">{`שולחן בלי הזמנה מראש. ביטול בחינם עד ${cancelBy(state)}. אם לא ביטלתם ולא הגעתם, נחייב ${formatPrice(depositOf(state))}.`}</p> : <ul className="bon__dishes">
          {cartLines(state.cart).map(({ dish, qty }) => (
            <li className="bon__dish" key={dish.id}>
              <span className="bon__qty num">{qty}</span>
              <span className="bon__name"><DishName dish={dish} /></span>
              <Price value={dish.price * qty} className="bon__price" />
            </li>
          ))}
        </ul>}
        {kitchenNote(state.note) && <p className="bon__note">{`הערה: ${kitchenNote(state.note)}`}</p>}
        <p className="bon__foot">
          <span>הזמנה <bdi className="num">{orderNumber(state.approvedAt)}</bdi></span>
          {!bare && <Price value={cartTotal(state.cart)} className="bon__total" />}
        </p>
      </div>
    </section>
  );
}
