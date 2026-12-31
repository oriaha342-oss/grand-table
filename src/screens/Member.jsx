import AppBar from '../components/AppBar.jsx';
import SavedOrderCard from '../components/SavedOrderCard.jsx';
import { memberById } from '../data/club.js';
import { useApp } from '../state/AppContext.jsx';
import { nextDayFor } from '../state/selectors.js';
import './screens.css';

export default function Member() {
  const { state, dispatch, nav } = useApp();
  const member = memberById(state.member);
  if (!member) return null;
  return (
    <>
      <AppBar title={`שלום, ${member.name}`} onBack={nav.back} />
      <div className="body body--safe stack">
        <p className="fine">מה בא לכם היום? · פרופיל מדומה</p>
        {member.orders.map((order) => {
          const day = nextDayFor(order);
          const choose = () => {
            dispatch({ type: 'load-order', order, day });
            nav.push('summary');
          };
          return <SavedOrderCard key={order.id} order={order} day={day} onChoose={choose} />;
        })}
      </div>
    </>
  );
}
