import { Check } from 'lucide-react';
import SendButton from '../components/SendButton.jsx';
import { ORDER_NUMBER } from '../data/menu.js';
import { useApp } from '../state/AppContext.jsx';
import { branchById, cartCount, DAYS, formatDishes, formatGuests } from '../state/selectors.js';
import './screens.css';

// הבחירה לשלוח אחר כך כבר נקלטה: זו הזמנה שמורה, לא אותה שאלה שוב. לכן השליחה היא כפתור רגוע בתוך כרטיס ההזמנה.
// הנוסח לא רומז מתי לשלוח, כי זה מה שהמבחן בודק
export default function Waiting() {
  const { state, nav } = useApp();
  return (
    <div className="body body--safe stack waiting">
      <span className="waiting__icon"><Check size={24} strokeWidth={1.75} aria-hidden="true" /></span>
      <h1 className="hero__title" tabIndex={-1} data-heading>ההזמנה שמורה</h1>
      <p className="hero__note">בחרתם לשלוח אחר כך. ההזמנה תחכה לכם כאן.</p>
      <div className="card waiting__card">
        <h2 className="section-title">הזמנה <bdi className="num">{ORDER_NUMBER}</bdi></h2>
        <p className="waiting__details">{[branchById(state.branch).name, DAYS[state.day].label, state.time, formatGuests(state.guests)].join(' · ')}</p>
        <p className="waiting__kitchen">{`${formatDishes(cartCount(state.cart))} בהמתנה. המטבח עוד לא התחיל.`}</p>
        <SendButton secondary onSent={() => nav.replace('status', { kind: 'fade' })} />
      </div>
    </div>
  );
}
