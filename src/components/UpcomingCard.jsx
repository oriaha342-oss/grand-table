import { useApp } from '../state/AppContext.jsx';
import { branchById, cartCount, DAYS, formatDishes } from '../state/selectors.js';
import LinkButton from './LinkButton.jsx';
import SendOrder from './SendOrder.jsx';
import './UpcomingCard.css';

// ההזמנה שמורה בטלפון ולא אצל חבר מועדון מסוים, ולכן הכרטיס אומר איפה היא ולא של מי
export default function UpcomingCard({ order, sendWindow }) {
  const { nav } = useApp();
  const day = DAYS.find((d) => d.date === order.date);
  return (
    <section className="card upcoming" aria-labelledby="upcoming-title">
      <div className="upcoming__head">
        <h2 className="upcoming__title" id="upcoming-title">ההזמנה הקרובה שלכם</h2>
        <LinkButton aria-label="פרטים ושינוי ההזמנה" onClick={() => nav.open('waiting')}>פרטים ושינוי</LinkButton>
      </div>
      <p className="upcoming__when num">{day.label}, {order.time}</p>
      <p className="upcoming__where">{`${branchById(order.branch).name} · ${formatDishes(cartCount(order.cart))} · שמורה בטלפון הזה`}</p>
      <SendOrder order={order} sendWindow={sendWindow} onSent={() => nav.open('status', { kind: 'fade' })} />
    </section>
  );
}
