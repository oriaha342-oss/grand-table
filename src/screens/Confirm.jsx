import { useState } from 'react';
import AddFood from '../components/AddFood.jsx';
import Bon from '../components/Bon.jsx';
import BottomBar from '../components/BottomBar.jsx';
import DemoNote from '../components/DemoNote.jsx';
import InfoBanner from '../components/InfoBanner.jsx';
import Pressable from '../components/Pressable.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import SealCheck from '../components/SealCheck.jsx';
import SendOrder from '../components/SendOrder.jsx';
import { DISCLAIMER, KITCHEN } from '../data/menu.js';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import { DAYS, isTableOnly } from '../state/selectors.js';
import { useLowScreen } from '../state/useLowScreen.js';
import { useSendWindow } from '../state/sendWindow.js';
import { useApproved } from '../state/useApproved.js';
import './screens.css';

export default function Confirm() {
  const { state: live, nav } = useApp();
  const state = useApproved(live);
  const sendWindow = useSendWindow({ ...state, date: DAYS[state.day].date });
  // כשאפשר לשלוח, השליחה היא הכפתור הראשי. במבחן היא פתוחה תמיד, וראשית רק בהזמנה להיום
  const sendFirst = TEST_MODE ? state.day === 0 : sendWindow === 'open';
  // כשהשליחה נפתחת מול העיניים הצבעים מתחלפים והמקום לא, כדי שאצבע בדרך לא תפגע בכפתור השני
  const [sendOnTop] = useState(sendFirst);
  const later = <Pressable className={`button ${sendFirst ? 'button--secondary' : 'button--primary'}`} onClick={() => nav.replace('waiting')}>אשלח אחר כך</Pressable>;
  const send = <SendOrder order={state} sendWindow={sendWindow} secondary={!sendFirst} onSent={() => nav.replace('status', { kind: 'fade' })} />;
  const low = useLowScreen();
  const bare = isTableOnly(state);
  const actions = bare ? (
    <BottomBar>
      <div className="confirm-actions">
        <PrimaryButton onClick={nav.leave}>למסך הראשי</PrimaryButton>
        <AddFood />
      </div>
    </BottomBar>
  ) : (
    <BottomBar>
      <div className="confirm-actions">{sendOnTop ? <>{send}{later}</> : <>{later}{send}</>}</div>
    </BottomBar>
  );
  return (
    <>
      {/* אזור נגלל בלי כפתורים: צריך פוקוס משלו כדי שאפשר יהיה לגלול במקלדת */}
      <div className="body stack" role="region" aria-label="אישור ההזמנה" tabIndex={0}>
        <div className="hero top-safe">
          <SealCheck />
          <h1 className="hero__title" tabIndex={-1} data-heading>השולחן שמור</h1>
          {bare && <DemoNote />}
        </div>
        <InfoBanner tone="calm">{bare ? 'השולחן מחכה לכם במסך הפתיחה, בטלפון הזה. אפשר להוסיף אליו אוכל גם אחר כך.' : 'המנות לא נכנסות להכנה עד שתלחצו "שלחו למטבח". אתם מחליטים מתי.'}</InfoBanner>
        <Bon state={state} />
        {!bare && <p className="timing">{KITCHEN.timing}</p>}
        <p className="fine">{DISCLAIMER}</p>
        {low && actions}
      </div>
      {/* שתי הבחירות תמיד על המסך, גם בהזמנה ארוכה ובטלפון קטן */}
      {!low && actions}
    </>
  );
}
