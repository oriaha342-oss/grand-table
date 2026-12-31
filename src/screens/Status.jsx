import { useEffect, useState } from 'react';
import Bon from '../components/Bon.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import RollingMaki from '../components/RollingMaki.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import StatusTracker from '../components/StatusTracker.jsx';
import { KITCHEN, TABLE_NUMBER } from '../data/menu.js';
import { useApp } from '../state/AppContext.jsx';
import './screens.css';

const STAGES = [
  { title: 'המטבח קיבל את ההזמנה' },
  { title: 'המטבח מכין' },
  { title: 'מוכן להגשה', note: `מוכן להגשה בשולחן ${TABLE_NUMBER}` },
];

export default function Status() {
  const { state, dispatch, nav } = useApp();
  const [stage, setStage] = useState(0);
  const last = stage === STAGES.length - 1;
  useEffect(() => {
    dispatch({ type: 'say', text: last ? STAGES[stage].note : STAGES[stage].title });
    if (last) return undefined;
    const timer = setTimeout(() => setStage(stage + 1), KITCHEN.stageMs);
    return () => clearTimeout(timer);
  }, [stage, last, dispatch]);
  return (
    <div className="body body--safe stack">
      <div className="hero top-safe">
        {last && <RollingMaki />}
        <h1 className="hero__title" tabIndex={-1} data-heading>{STAGES[stage].title}</h1>
        <p className="hero__note">{last ? STAGES[stage].note : `זמן הכנה: ${KITCHEN.estimate}`}</p>
      </div>
      <StatusTracker stages={STAGES.map((s) => (s.title === STAGES[2].title ? { title: s.title } : s))} current={stage} />
      {/* לפני שהמטבח מתחיל עוד אפשר להתחרט */}
      {stage === 0 && <SecondaryButton onClick={() => nav.replace('waiting', { kind: 'back' })}>ביטול השליחה</SecondaryButton>}
      {last && <PrimaryButton onClick={() => nav.home()}>חזרה למסך הראשי</PrimaryButton>}
      <Bon state={state} />
    </div>
  );
}
