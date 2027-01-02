import { useEffect, useRef } from 'react';
import PrimaryButton from '../components/PrimaryButton.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import UpcomingCard from '../components/UpcomingCard.jsx';
import { BRAND, DISCLAIMER } from '../data/menu.js';
import { HOME_LOGO, HOME_PHOTO } from '../data/homeMedia.js';
import { CLUB_VISIBLE, TEST_MODE } from '../research/recorder.js';
import { BRANCH_BACKDROP, preload } from '../data/sushiPhotos.js';
import { useApp } from '../state/AppContext.jsx';
import { isTableOnly } from '../state/selectors.js';
import { useUpcoming } from '../state/useUpcoming.js';
import './screens.css';

const HOLD_MS = 2000;

export default function Home() {
  const { state, dispatch, nav } = useApp();
  const upcoming = useUpcoming();
  const sendFirst = upcoming.order && !upcoming.order.sentAt && (isTableOnly(upcoming.order) || upcoming.sendWindow === 'open');
  const timer = useRef(null);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);
  useEffect(() => {
    // אחרי שמסך הפתיחה עצמו נטען
    const load = () => preload([BRANCH_BACKDROP]);
    if (document.readyState === 'complete') return load();
    window.addEventListener('load', load, { once: true });
    return () => window.removeEventListener('load', load);
  }, []);
  const hold = () => {
    cancel();
    timer.current = setTimeout(() => nav.push('results'), HOLD_MS);
  };
  const longPress = TEST_MODE ? { onPointerDown: hold, onPointerUp: cancel, onPointerLeave: cancel, onPointerCancel: cancel, onContextMenu: (e) => e.preventDefault() } : {};
  const start = () => {
    // הזמנה שמורה שנטענה ונזנחה לא תמלא מראש הזמנה רגילה
    if (state.fromClub) dispatch({ type: 'clear-order' });
    nav.push('branch');
  };
  return (
    <div className={`home ${HOME_PHOTO ? 'home--photo' : 'on-dark'} ${upcoming.order ? 'home--order' : ''}`}>
      {HOME_PHOTO && <div className="home__photo" aria-hidden="true"><img src={HOME_PHOTO} alt="" draggable="false" /></div>}
      <h1 className="home__brand" tabIndex={-1} data-heading {...longPress}>
        {HOME_PHOTO && HOME_LOGO ? <img className="home__logo" src={HOME_LOGO} alt={BRAND.join(' ')} draggable="false" /> : BRAND.map((line) => <span key={line}>{line}</span>)}
      </h1>
      <p className="home__tagline">שמרו שולחן, בחרו מראש, והמטבח מתחיל כשתגידו.</p>
      <div className="home__actions">
        {upcoming.order && <UpcomingCard {...upcoming} />}
        {sendFirst ? <SecondaryButton onClick={start}>להזמנה חדשה</SecondaryButton> : <PrimaryButton tone={HOME_PHOTO ? 'brand' : 'light'} onClick={start}>{upcoming.order ? 'להזמנה חדשה' : 'בואו נתחיל'}</PrimaryButton>}
        {CLUB_VISIBLE && <SecondaryButton onClick={() => nav.push('club')}>חברי מועדון: הזמנה מהירה</SecondaryButton>}
      </div>
      {/* במבחן המנחה אומר את זה בקול. באתר הפתוח השורה נשארת */}
      {!TEST_MODE && <p className="home__fine">{DISCLAIMER}</p>}
    </div>
  );
}
