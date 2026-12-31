import { useIsPresent } from 'framer-motion';
import { useRef } from 'react';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from './AppContext.jsx';
import { useSendWindow } from './sendWindow.js';

// ההזמנה השמורה, כל עוד מועדה לא עבר. במבחן אין כרטיס, כדי שכל המשתתפים יראו אותו מסלול
export function useUpcoming() {
  const { state } = useApp();
  const sendWindow = useSendWindow(state.upcoming);
  const order = !TEST_MODE && sendWindow !== 'passed' ? state.upcoming : null;
  // מסך שנמוג ממשיך להציג את מה שהיה בו, גם אם ההזמנה כבר נשלחה
  const present = useIsPresent();
  const shown = useRef(null);
  if (present || !shown.current) shown.current = { order, sendWindow };
  return shown.current;
}
