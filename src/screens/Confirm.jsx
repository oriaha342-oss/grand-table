import InfoBanner from '../components/InfoBanner.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import SealCheck from '../components/SealCheck.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import SendButton from '../components/SendButton.jsx';
import TableDetails from '../components/TableDetails.jsx';
import { DISCLAIMER, KITCHEN, ORDER_NUMBER } from '../data/menu.js';
import { useApp } from '../state/AppContext.jsx';
import './screens.css';

export default function Confirm() {
  const { state, nav } = useApp();
  // הזמנה ליום אחר: אי אפשר לשלוח למטבח לפני יום הארוחה
  const today = state.day === 0;
  const wait = () => nav.replace('waiting');
  return (
    <div className="body body--safe stack">
      <div className="hero top-safe">
        <SealCheck />
        <h1 className="hero__title" tabIndex={-1} data-heading>השולחן שמור</h1>
      </div>
      <TableDetails state={state}>
        <div className="row"><dt>הזמנה</dt><dd><bdi className="num">{ORDER_NUMBER}</bdi></dd></div>
      </TableDetails>
      {today ? (
        <>
          <InfoBanner>המנות לא נכנסות להכנה עד שתלחצו "שלחו למטבח". לחצו כשאתם בדרך או כשהגעתם.</InfoBanner>
          <SendButton onSent={() => nav.replace('status', { kind: 'fade' })} />
          <p className="timing">{KITCHEN.timing}</p>
          <SecondaryButton onClick={wait}>אשלח כשאגיע</SecondaryButton>
        </>
      ) : (
        <>
          <InfoBanner>המנות לא נכנסות להכנה עד שתגיעו ותלחצו "שלחו למטבח".</InfoBanner>
          <PrimaryButton onClick={wait}>אשלח כשאגיע</PrimaryButton>
        </>
      )}
      <p className="fine">{DISCLAIMER}</p>
    </div>
  );
}
