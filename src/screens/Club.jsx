import AppBar from '../components/AppBar.jsx';
import SavedOrderCard from '../components/SavedOrderCard.jsx';
import { MEMBER } from '../data/club.js';
import { useApp } from '../state/AppContext.jsx';
import { nextDayFor } from '../state/selectors.js';
import './screens.css';

export default function Club() {
  const { dispatch, nav } = useApp();
  return (
    <>
      <AppBar title={`שלום, ${MEMBER.name}`} onBack={nav.back} />
      <div className="body body--safe stack">
        <p className="fine">{MEMBER.note}</p>
        {MEMBER.orders.map((order) => {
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
