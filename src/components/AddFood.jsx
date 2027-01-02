import { useApp } from '../state/AppContext.jsx';
import { currentEntry } from '../state/reducer.js';
import PrimaryButton from './PrimaryButton.jsx';
import SecondaryButton from './SecondaryButton.jsx';

// הוספת אוכל לשולחן שמור: ישר לתפריט, ומשם לסיכום ולשמירה
export default function AddFood({ primary = false }) {
  const { state, nav } = useApp();
  const open = () => {
    if (!state.approved) return nav.open('summary', { edit: true, menu: true });
    if (currentEntry(state).screen !== 'summary') nav.replace('summary', { edit: true });
    return nav.push('dishes', true);
  };
  const Button = primary ? PrimaryButton : SecondaryButton;
  return <Button onClick={open}>הוספת אוכל מראש</Button>;
}
