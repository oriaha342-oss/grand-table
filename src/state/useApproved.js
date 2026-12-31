import { useRef } from 'react';

// ביציאה מההזמנה המצב מתאפס בזמן שהמסך עוד נמוג: ממשיכים להציג את ההזמנה האחרונה שהייתה בו
export function useApproved(live) {
  const shown = useRef(live);
  if (live.approved) shown.current = live;
  return shown.current;
}
