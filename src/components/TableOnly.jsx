import { CalendarCheck } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../state/AppContext.jsx';
import { branchById, cartCount, DAYS, depositTerms, formatGuests, isTableReady } from '../state/selectors.js';
import { useUpcoming } from '../state/useUpcoming.js';
import LinkButton from './LinkButton.jsx';
import PaySheet from './PaySheet.jsx';

// מסלול צדדי למי שרוצה רק מקום. ההזמנה מראש נשארת הכפתור הראשי
export default function TableOnly() {
  const { state, dispatch, nav } = useApp();
  const { order: saved } = useUpcoming();
  const [open, setOpen] = useState(false);
  const ready = isTableReady(state);
  const reserve = () => {
    dispatch({ type: 'approve', at: Date.now(), tableOnly: true });
    nav.push('confirm');
  };
  return (
    <PaySheet
      open={open}
      onClose={() => setOpen(false)}
      title="לשמור שולחן, בלי אוכל?"
      icon={CalendarCheck}
      terms={ready && (
        <>
          <p className="sheet__what">{`${DAYS[state.day].label}, ${state.time} · ${branchById(state.branch).name} · ${formatGuests(state.guests)}`}</p>
          <p>{depositTerms(state)}</p>
          {cartCount(state.cart) > 0 && <p>המנות שבחרתם לא ייכנסו להזמנה.</p>}
          {saved && <p>{saved.sentAt ? 'ההזמנה הקודמת כבר אצל המטבח. במסך הפתיחה יופיע רק השולחן החדש.' : 'השולחן הזה יחליף את ההזמנה שכבר שמורה אצלכם.'}</p>}
        </>
      )}
      action="בחרו אמצעי תשלום לפיקדון, והשולחן יישמר."
      onPaid={reserve}
    >
      <LinkButton className="link--wide" blocked={!ready} onClick={() => setOpen(true)}>רק שולחן, בלי אוכל</LinkButton>
    </PaySheet>
  );
}
