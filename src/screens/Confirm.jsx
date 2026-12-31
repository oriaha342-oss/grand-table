import Bon from '../components/Bon.jsx';
import BottomBar from '../components/BottomBar.jsx';
import InfoBanner from '../components/InfoBanner.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import SealCheck from '../components/SealCheck.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import SendButton from '../components/SendButton.jsx';
import { DISCLAIMER, KITCHEN } from '../data/menu.js';
import { useApp } from '../state/AppContext.jsx';
import './screens.css';

export default function Confirm() {
  const { state, nav } = useApp();
  // בהזמנה ליום אחר ההמתנה היא הכפתור הראשי. השליחה תמיד זמינה: הלקוח קובע מתי המטבח מתחיל
  const today = state.day === 0;
  const Later = today ? SecondaryButton : PrimaryButton;
  const later = <Later onClick={() => nav.replace('waiting')}>אשלח אחר כך</Later>;
  const send = <SendButton secondary={!today} onSent={() => nav.replace('status', { kind: 'fade' })} />;
  return (
    <>
      <div className="body stack">
        <div className="hero top-safe">
          <SealCheck />
          <h1 className="hero__title" tabIndex={-1} data-heading>השולחן שמור</h1>
        </div>
        <Bon state={state} />
        <InfoBanner tone="calm">המנות לא נכנסות להכנה עד שתלחצו "שלחו למטבח". אתם מחליטים מתי.</InfoBanner>
        <p className="timing">{KITCHEN.timing}</p>
        <p className="fine">{DISCLAIMER}</p>
      </div>
      {/* שתי הבחירות תמיד על המסך, גם בהזמנה ארוכה ובטלפון קטן */}
      <BottomBar>
        <div className="confirm-actions">{today ? <>{send}{later}</> : <>{later}{send}</>}</div>
      </BottomBar>
    </>
  );
}
