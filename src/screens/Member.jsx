import AppBar from '../components/AppBar.jsx';
import LinkButton from '../components/LinkButton.jsx';
import SavedOrderCard from '../components/SavedOrderCard.jsx';
import UpcomingCard from '../components/UpcomingCard.jsx';
import { memberById, usualOf } from '../data/club.js';
import { useApp } from '../state/AppContext.jsx';
import { nextDayFor } from '../state/selectors.js';
import { useUpcoming } from '../state/useUpcoming.js';
import './screens.css';

export default function Member() {
  const { state, dispatch, nav } = useApp();
  const upcoming = useUpcoming();
  const member = memberById(state.member);
  if (!member) return null;
  // מסלול ההזמנה הרגיל, עם הסניף ומספר הסועדים הרגילים כבר מסומנים. טיוטה שהתחילו נשמרת
  const other = () => {
    dispatch({ type: 'member-menu', ...usualOf(member) });
    nav.push('branch');
  };
  return (
    <>
      <AppBar title={`שלום, ${member.name}`} onBack={nav.back} />
      <div className="body body--safe stack">
        {upcoming.order && <UpcomingCard {...upcoming} />}
        <p className="fine">מה בא לכם היום? · פרופיל מדומה</p>
        <ul className="card">
          {member.orders.map((order) => {
            const day = nextDayFor(order);
            const choose = () => {
              dispatch({ type: 'load-order', order, day });
              nav.push('summary');
            };
            return <SavedOrderCard key={order.id} order={order} day={day} onChoose={choose} />;
          })}
          <li className="saved">
            <div className="saved__toggle">
              <h2 className="saved__title">התפריט המלא</h2>
              <p className="saved__when">מנות ושעה לבחירתכם</p>
            </div>
            <LinkButton onClick={other}>להזמין משהו אחר</LinkButton>
          </li>
        </ul>
      </div>
    </>
  );
}
