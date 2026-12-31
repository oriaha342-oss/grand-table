import AppBar from '../components/AppBar.jsx';
import BottomBar from '../components/BottomBar.jsx';
import DateChips from '../components/DateChips.jsx';
import GuestStepper from '../components/GuestStepper.jsx';
import InfoBanner from '../components/InfoBanner.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import TimeSlotGrid from '../components/TimeSlotGrid.jsx';
import { useApp } from '../state/AppContext.jsx';
import { heldLunchText } from '../state/reducer.js';
import { DAYS, isFull, isLunch, isTableReady, TIMES } from '../state/selectors.js';
import './screens.css';

function Notice({ state, dispatch }) {
  if (state.lostTime) return <InfoBanner><bdi>{state.lostTime}</bdi> כבר מלא. בחרו שעה אחרת.</InfoBanner>;
  if (state.heldLunch && state.time) return <InfoBanner action="ביטול" onAction={() => dispatch({ type: 'undo-lunch' })}>{heldLunchText(state.heldLunch)}</InfoBanner>;
  if (isLunch(state.time)) return <InfoBanner>עסקיות זמינות בשעה הזו</InfoBanner>;
  return null;
}

export default function Table({ edit }) {
  const { state, dispatch, nav } = useApp();
  const slots = TIMES.map((time) => ({ time, full: isFull(state.branch, state.day, time), lunch: isLunch(time) }));
  const notice = Notice({ state, dispatch });
  return (
    <>
      <AppBar title="מתי מגיעים?" onBack={nav.back} />
      <ProgressSteps current={1} />
      <div className="body stack stack--loose">
        <DateChips days={DAYS} value={state.day} onChange={(day) => dispatch({ type: 'day', day })} />
        <TimeSlotGrid slots={slots} value={state.time} onChange={(time) => dispatch({ type: 'time', time })} />
        <GuestStepper value={state.guests} onChange={(delta) => dispatch({ type: 'guests', delta })} />
      </div>
      <BottomBar>
        {notice && <div className="footer-note">{notice}</div>}
        <PrimaryButton disabled={!isTableReady(state)} onClick={() => (edit ? nav.finishEdit() : nav.push('dishes'))}>להמשך</PrimaryButton>
      </BottomBar>
    </>
  );
}
