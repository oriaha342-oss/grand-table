import { Clock } from 'lucide-react';
import BottomBar from '../components/BottomBar.jsx';
import SendButton from '../components/SendButton.jsx';
import { useApp } from '../state/AppContext.jsx';
import { branchById, cartCount, DAYS, formatDishes, formatGuests } from '../state/selectors.js';
import './screens.css';

// הלקוח בחר לשלוח בהגעה: המטבח מחכה, ויש פעולה אחת שמתאימה לרגע ההגעה
export default function Waiting() {
  const { state, nav } = useApp();
  return (
    <>
      <div className="body stack waiting">
        <span className="waiting__icon"><Clock size={24} strokeWidth={1.75} aria-hidden="true" /></span>
        <h1 className="hero__title" tabIndex={-1} data-heading>השולחן מחכה לכם</h1>
        <p className="hero__note">{[branchById(state.branch).name, DAYS[state.day].label, state.time, formatGuests(state.guests)].join(' · ')}</p>
        <div className="card waiting__card">
          <h2 className="section-title">המטבח עוד לא התחיל</h2>
          <p>{`${formatDishes(cartCount(state.cart))} בהמתנה. ההכנה תתחיל רק כשתגיעו ותלחצו על הכפתור למטה.`}</p>
        </div>
      </div>
      <BottomBar><SendButton label="הגעתי, שלחו למטבח" onSent={() => nav.replace('status', { kind: 'fade' })} /></BottomBar>
    </>
  );
}
