import { AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import AppBar from '../components/AppBar.jsx';
import BottomBar from '../components/BottomBar.jsx';
import DateChips from '../components/DateChips.jsx';
import GuestStepper from '../components/GuestStepper.jsx';
import InfoBanner from '../components/InfoBanner.jsx';
import LunchCard from '../components/LunchCard.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import TableOnly from '../components/TableOnly.jsx';
import TimeSlotGrid from '../components/TimeSlotGrid.jsx';
import { HOURS } from '../data/menu.js';
import { CATEGORY_PHOTOS, preload } from '../data/sushiPhotos.js';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import { heldLunchText, lostTimeText } from '../state/reducer.js';
import { DAYS, isFull, isLunch, isLunchDay, isNoon, isPast, isTableReady, missingForTable, timesOf } from '../state/selectors.js';
import './screens.css';

function Notice({ state, onUndo }) {
  if (state.lostTime) return <InfoBanner>{lostTimeText(state.lostTime)}</InfoBanner>;
  if (state.heldLunch && state.time) return <InfoBanner action={state.heldLunch.time ? `חזרה ל${state.heldLunch.day === state.day ? `-${state.heldLunch.time}` : `יום הקודם`}` : undefined} onAction={onUndo}>{heldLunchText(state.heldLunch)}</InfoBanner>;
  return null;
}

export default function Table({ edit }) {
  const { state, dispatch, nav } = useApp();
  useEffect(() => preload(Object.values(CATEGORY_PHOTOS)), []);
  const slots = timesOf(state.day).map((time) => ({ time, full: isFull(state.branch, state.day, time), past: time !== state.time && isPast(state.day, time) }));
  const lunchCard = (
    <AnimatePresence initial={false}>
      {isLunch(state.day, state.time) && <LunchCard key="lunch" onOpen={edit ? undefined : () => nav.push('dishes', false, 'business')} />}
    </AnimatePresence>
  );
  const groups = [
    { title: isLunchDay(state.day) ? HOURS.groups.lunch : HOURS.groups.noon, slots: slots.filter((s) => isNoon(s.time)), lunch: isLunchDay(state.day), extra: lunchCard },
    { title: HOURS.groups.later, slots: slots.filter((s) => !isNoon(s.time)) },
  ];
  const body = useRef(null);
  const undone = useRef(false);
  // כפתור הביטול נעלם עם ההודעה: הפוקוס עובר לשעה שחזרה
  useEffect(() => {
    if (!undone.current) return;
    undone.current = false;
    body.current.querySelector('.slots [tabindex="0"]')?.focus();
  }, [state.heldLunch]);
  const onUndo = () => {
    undone.current = true;
    dispatch({ type: 'undo-lunch' });
  };
  const notice = Notice({ state, onUndo });
  return (
    <>
      <AppBar title="מתי מגיעים?" onBack={nav.back} />
      <ProgressSteps current={1} />
      <div className="body stack" ref={body}>
        {/* ראשון, כדי שברירת המחדל תיראה גם במסך נמוך */}
        <GuestStepper value={state.guests} onChange={(delta) => dispatch({ type: 'guests', delta })} />
        <DateChips days={DAYS} value={state.day} onChange={(day) => dispatch({ type: 'day', day })} />
        <TimeSlotGrid groups={groups} value={state.time} onChange={(time) => dispatch({ type: 'time', time })} />
      </div>
      <BottomBar>
        {notice && <div className="footer-note">{notice}</div>}
        <PrimaryButton disabled={!isTableReady(state)} onClick={() => (edit ? nav.finishEdit() : nav.push('dishes'))}>{missingForTable(state) ?? 'להמשך'}</PrimaryButton>
        {!edit && !TEST_MODE && <div className="side-path"><TableOnly /></div>}
      </BottomBar>
    </>
  );
}
