import { useState } from 'react';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import { arriveBy, cartTotal } from '../state/selectors.js';
import PaySheet from './PaySheet.jsx';
import Price from './Price.jsx';
import SendButton from './SendButton.jsx';

// מי שסרק את הקוד בשולחן שולח בלחיצה אחת. מרחוק נוסף אישור אחד, שמגן על המסעדה מהזמנה שנזנחת
export default function SendOrder({ order, sendWindow, secondary = false, onSent }) {
  const { state } = useApp();
  const [open, setOpen] = useState(false);
  const direct = TEST_MODE || state.atTable;
  return (
    <PaySheet
      open={open}
      onClose={() => setOpen(false)}
      title="שהאוכל יהיה מוכן כשתגיעו?"
      terms={<p>עכשיו לא יורד כסף. נחייב <Price value={cartTotal(order.cart)} /> רק אם המטבח הכין ולא הגעתם עד {arriveBy(order)}.</p>}
      action="בחרו אמצעי תשלום לערבות, וההזמנה תישלח למטבח."
      onPaid={onSent}
    >
      <SendButton sendWindow={sendWindow} secondary={secondary} direct={!direct} onSent={direct ? onSent : () => setOpen(true)} />
    </PaySheet>
  );
}
