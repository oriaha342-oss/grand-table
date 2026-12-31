import AppBar from '../components/AppBar.jsx';
import BottomBar from '../components/BottomBar.jsx';
import DateChips from '../components/DateChips.jsx';
import GuestStepper from '../components/GuestStepper.jsx';
import InfoBanner from '../components/InfoBanner.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import TimeSlotGrid from '../components/TimeSlotGrid.jsx';
import { HOURS } from '../data/menu.js';
import { useApp } from '../state/AppContext.jsx';
import { heldLunchText } from '../state/reducer.js';
import { DAYS, isFull, isLunch, isTableReady, missingForTable, TIMES } from '../state/selectors.js';
import './screens.css';

function Notice({ state, dispatch }) {
  if (state.lostTime) return <InfoBanner><bdi>{state.lostTime}</bdi> כבר מלא. בחרו שעה אחרת.</InfoBanner>;
  if (state.heldLunch && state.time) return <InfoBanner action="ביטול" onAction={() => dispatch({ type: 'undo-lunch' })}>{heldLunchText(state.heldLunch)}</InfoBanner>;
  if (isLunch(state.time)) return <InfoBanner>עסקיות זמינות בשעה הזו</InfoBanner>;
  return null;
}

export default function Table({ edit }) {
  const { state, dispatch, nav } = useApp();
  const slots = TIMES.map((time) => ({ time, full: isFull(state.branch, state.day, time) }));
  const groups = [
    { title: HOURS.groups.lunch, slots: slots.filter((s) => isLunch(s.time)) },
    { title: HOURS.groups.later, slots: slots.filter((s) => !isLunch(s.time)) },
  ];
  const notice = Notice({ state, dispatch });
  return (
    <>
      <AppBar title="מתי מגיעים?" onBack={nav.back} />
      <ProgressSteps current={1} />
      <div className="body stack">
        {/* ראשון, כדי שברירת המחדל תיראה גם במסך נמוך */}
        <GuestStepper value={state.guests} onChange={(delta) => dispatch({ type: 'guests', delta })} />
        <DateChips days={DAYS} value={state.day} onChange={(day) => dispatch({ type: 'day', day })} />
        <TimeSlotGrid groups={groups} value={state.time} onChange={(time) => dispatch({ type: 'time', time })} />
      </div>
      <BottomBar>
        {notice && <div className="footer-note">{notice}</div>}
        <PrimaryButton disabled={!isTableReady(state)} onClick={() => (edit ? nav.finishEdit() : nav.push('dishes'))}>{missingForTable(state) ?? 'להמשך'}</PrimaryButton>
      </BottomBar>
    </>
  );
}
