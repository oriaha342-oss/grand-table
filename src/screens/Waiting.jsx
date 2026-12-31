import Bon from '../components/Bon.jsx';
import SendButton from '../components/SendButton.jsx';
import { useApp } from '../state/AppContext.jsx';
import { cartCount, formatDishes } from '../state/selectors.js';
import './screens.css';

// הבחירה לשלוח אחר כך כבר נקלטה: זו הזמנה שמורה, לא אותה שאלה שוב. לכן השליחה היא כפתור רגוע בתוך כרטיס ההזמנה.
// הנוסח לא רומז מתי לשלוח, כי זה מה שהמבחן בודק
export default function Waiting() {
  const { state, nav } = useApp();
  return (
    <div className="body body--safe stack waiting">
      <h1 className="hero__title" tabIndex={-1} data-heading>ההזמנה שמורה</h1>
      <p className="hero__note">בחרתם לשלוח אחר כך. ההזמנה תחכה לכם כאן.</p>
      <div className="waiting__card">
        <Bon state={state} />
        <p className="waiting__kitchen">{`${formatDishes(cartCount(state.cart))} בהמתנה. המטבח עוד לא התחיל.`}</p>
        <SendButton secondary onSent={() => nav.replace('status', { kind: 'fade' })} />
      </div>
    </div>
  );
}
