import { useEffect, useRef, useState } from 'react';
import AppBar from '../components/AppBar.jsx';
import LinkButton from '../components/LinkButton.jsx';
import RunResults from '../components/RunResults.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import { recorder } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import './screens.css';

const clock = new Intl.DateTimeFormat('he-IL', { dateStyle: 'short', timeStyle: 'short' });

export default function Results() {
  const { state, nav } = useApp();
  const [asking, setAsking] = useState(false);
  const manage = useRef(null);
  const moved = useRef(false);
  // הכפתור שנלחץ מתחלף: הפוקוס עובר לשאלה, ובחזרה
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    manage.current.querySelector(asking ? 'p' : 'button').focus();
  }, [asking]);
  const ask = (value) => {
    moved.current = true;
    setAsking(value);
  };
  const [runs] = useState(() => recorder.runs());

  return (
    <>
      <AppBar title="תוצאות" onBack={state.stack.length > 1 ? nav.back : undefined} />
      <div className="body body--safe stack">
        <p className="fine">{runs.length === 0 ? 'אין עדיין הקלטה' : runs.length === 1 ? 'הרצה אחת שמורה בטלפון הזה' : `${runs.length} הרצות שמורות בטלפון הזה. לחיצה על הרצה פותחת אותה.`}</p>
        {/* האחרונה פתוחה, כי לרוב מסתכלים מיד אחרי המשתתף */}
        {runs.map((run, i) => (
          <details className="run" key={run.startedAt} open={i === runs.length - 1} data-testid="run">
            <summary className="run__title"><span>{`הרצה ${i + 1}`}</span><span className="run__when num">{clock.format(run.startedAt)}</span></summary>
            <RunResults data={run} />
          </details>
        ))}
        <SecondaryButton onClick={() => nav.restart()}>משתתף חדש</SecondaryButton>
        {runs.length > 0 && <p className="fine">ההרצות נשמרות גם אחרי "משתתף חדש".</p>}
        {runs.length > 0 && <div className="stack" ref={manage}>{asking ? (
          <div className="card empty" role="group" aria-label="מחיקת כל ההרצות">
            <p tabIndex={-1} data-landing>{runs.length === 1 ? 'ההרצה תימחק מהטלפון, ואי אפשר לשחזר אותה.' : `כל ${runs.length} ההרצות יימחקו מהטלפון, ואי אפשר לשחזר אותן.`}</p>
            <SecondaryButton onClick={() => nav.restart(true)}>כן, למחוק הכול</SecondaryButton>
            <LinkButton onClick={() => ask(false)}>ביטול</LinkButton>
          </div>
        ) : (
          <LinkButton onClick={() => ask(true)}>מחיקת כל ההרצות</LinkButton>
        )}</div>}
      </div>
    </>
  );
}
