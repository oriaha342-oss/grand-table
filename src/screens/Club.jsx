import { useState } from 'react';
import AppBar from '../components/AppBar.jsx';
import InfoBanner from '../components/InfoBanner.jsx';
import PhoneField from '../components/PhoneField.jsx';
import Pressable from '../components/Pressable.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import { formatPhone, memberByPhone, MEMBERS, PHONE_DIGITS } from '../data/club.js';
import { useApp } from '../state/AppContext.jsx';
import './screens.css';

const UNKNOWN = 'המספר הזה עוד לא במועדון. אפשר להזמין גם בלעדיו.';

// המספר חי רק בזיכרון של המסך הזה: לא נשמר, לא נרשם במחקר ולא נשלח
export default function Club() {
  const { dispatch, nav } = useApp();
  const [digits, setDigits] = useState('');
  const [unknown, setUnknown] = useState(false);
  const ready = digits.length === PHONE_DIGITS;

  const change = (value) => {
    setDigits(value);
    setUnknown(false);
  };
  const submit = (event) => {
    event.preventDefault();
    if (!ready) return;
    const member = memberByPhone(digits);
    if (!member) {
      setUnknown(true);
      return dispatch({ type: 'say', text: UNKNOWN });
    }
    document.activeElement?.blur();
    dispatch({ type: 'member', id: member.id });
    nav.push('member');
  };
  const regular = () => {
    dispatch({ type: 'clear-order' });
    nav.push('branch');
  };

  return (
    <>
      <AppBar title="כניסה למועדון" onBack={nav.back} />
      <div className="body body--safe stack">
        <form className="stack" onSubmit={submit} noValidate>
          <PhoneField label="מספר הטלפון שלך במועדון" value={digits} onChange={change} errorId={unknown ? 'phone-error' : undefined} />
          <PrimaryButton type="submit" disabled={!ready}>{ready ? 'כניסה' : 'הזינו 10 ספרות'}</PrimaryButton>
        </form>
        {unknown && (
          <>
            <InfoBanner id="phone-error">{UNKNOWN}</InfoBanner>
            <SecondaryButton onClick={regular}>להזמנה רגילה</SecondaryButton>
          </>
        )}
        <section className="card demo" aria-labelledby="demo-title">
          <h2 className="section-title" id="demo-title">מספרים להדגמה</h2>
          <p className="demo__note">אל תזינו מספר אמיתי. בחרו אחד מהמספרים הבדויים, והוא ימולא בשדה.</p>
          <ul>
            {MEMBERS.map((m) => (
              <li key={m.id}>
                <Pressable className="demo__number" onClick={() => change(m.phone)}>
                  <span>{m.name}</span><bdi dir="ltr" className="num">{formatPhone(m.phone)}</bdi>
                </Pressable>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
