import { useEffect, useRef, useState } from 'react';
import { KITCHEN } from '../data/menu.js';
import { STAGES } from '../data/stages.js';
import { KITCHEN_ON } from '../kitchen/config.js';
import { useApp } from './AppContext.jsx';
import { useStage } from './useStage.js';

const LAST = STAGES.length - 1;
const TEXT = {
  sending: { title: 'שולחים למטבח', note: 'זה לוקח רגע.' },
  offline: { title: 'ההזמנה עוד לא הגיעה למטבח', note: 'אין חיבור. היא תישלח לבד כשהחיבור יחזור.' },
  sent: { title: 'ההזמנה נשלחה', note: 'מחכים שהמטבח יאשר.' },
};

// איפה ההזמנה עכשיו. השלבים באים ממסך המטבח, ורק אם בחרו בהדמיה הם מתקדמים לפי השעון
export function useProgress() {
  const { state: { upcoming }, kitchen } = useApp();
  // מסך שנמוג ממשיך להציג את ההזמנה שהייתה בו
  const shown = useRef(upcoming);
  if (upcoming?.sentAt) shown.current = upcoming;
  const order = shown.current;
  const linked = KITCHEN_ON && Boolean(order?.sendId);
  const real = linked && kitchen.id === order.sendId && kitchen.stage !== null ? Math.min(kitchen.stage, LAST) : null;
  const simulated = real === null && Boolean(order?.simAt);
  const byClock = useStage(real !== null || !order ? null : linked ? order.simAt ?? null : order.sentAt);
  const stage = real ?? byClock;
  const delivered = linked && kitchen.id === order.sendId && kitchen.delivered;
  const phase = stage !== null ? 'stage' : delivered ? 'sent' : kitchen.slow ? 'offline' : 'sending';
  const last = stage === LAST;
  const text = stage === null ? TEXT[phase] : { title: STAGES[stage].title, note: last ? STAGES[stage].note : `זמן הכנה: ${KITCHEN.estimate}` };

  // המטבח לא ענה זמן מה: מציעים להמשיך בהדמיה
  const [quiet, setQuiet] = useState(false);
  useEffect(() => {
    setQuiet(false);
    if (phase !== 'sent') return undefined;
    const timer = setTimeout(() => setQuiet(true), KITCHEN.answerMs);
    return () => clearTimeout(timer);
  }, [phase]);
  return { ...text, stage, last, linked, delivered, simulated, id: order?.sendId, canSimulate: phase === 'offline' || (phase === 'sent' && quiet) };
}
