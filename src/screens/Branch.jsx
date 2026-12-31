import AppBar from '../components/AppBar.jsx';
import BottomBar from '../components/BottomBar.jsx';
import BranchCard from '../components/BranchCard.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import { BRANCHES } from '../data/menu.js';
import { useApp } from '../state/AppContext.jsx';
import './screens.css';

export default function Branch({ edit }) {
  const { state, dispatch, nav } = useApp();
  const next = () => {
    if (!edit) return nav.push('table');
    // בסניף החדש השעה שנבחרה מלאה: ממשיכים לבחירת שעה במקום לחזור לסיכום
    if (!state.time) return nav.replace('table', { edit: true });
    return nav.finishEdit();
  };
  return (
    <>
      <AppBar title="לאיזה סניף?" onBack={nav.back} />
      <ProgressSteps current={0} />
      <div className="body stack" role="radiogroup" aria-label="סניף">
        {BRANCHES.map((b) => <BranchCard key={b.id} branch={b} selected={state.branch === b.id} onSelect={() => dispatch({ type: 'branch', id: b.id })} />)}
      </div>
      <BottomBar><PrimaryButton disabled={!state.branch} onClick={next}>{state.branch ? 'להמשך' : 'בחרו סניף'}</PrimaryButton></BottomBar>
    </>
  );
}
