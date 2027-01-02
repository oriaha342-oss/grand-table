import { useEffect, useRef, useState } from 'react';
import applePay from '../assets/pay/apple-pay.svg';
import googlePay from '../assets/pay/google-pay.svg';
import { useMotion } from '../motion/config.js';
import Pressable from './Pressable.jsx';
import { SendShape } from './SendButton.jsx';
import './Button.css';
import './PayButtons.css';

const GUARD_MS = 600;
const WALLETS = [
  { id: 'apple', name: 'Apple Pay', logo: applePay },
  { id: 'google', name: 'Google Pay', logo: googlePay },
];

// הדמיה בלבד: הכפתורים נראים כמו האמיתיים ורק שולחים את ההזמנה בתוך האב־טיפוס.
// אין כאן חיבור לשירות תשלום, ואסור להוסיף כזה בדף ציבורי
export default function PayButtons({ icon, onSent }) {
  const { reduced } = useMotion();
  const [chosen, setChosen] = useState(null);
  const shownAt = useRef(0);
  useEffect(() => void (shownAt.current = performance.now()), []);
  const pay = (id) => {
    if (chosen || performance.now() - shownAt.current <= GUARD_MS) return;
    if (reduced) onSent();
    else setChosen(id);
  };
  return (
    <div className="pay">
      {WALLETS.map(({ id, name, logo }) =>
        chosen === id ? (
          <SendShape key={id} icon={icon} onSent={onSent} />
        ) : (
          <Pressable key={id} className="button pay__button" blocked={Boolean(chosen)} onClick={() => pay(id)}>
            <img className={`pay__logo pay__logo--${id}`} src={logo} alt={name} />
          </Pressable>
        ),
      )}
    </div>
  );
}
