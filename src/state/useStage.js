import { useEffect, useState } from 'react';
import { KITCHEN } from '../data/menu.js';
import { STAGES } from '../data/stages.js';

const LAST = STAGES.length - 1;
const stageAt = (sentAt, now) => Math.min(LAST, Math.max(0, Math.floor((now - sentAt) / KITCHEN.stageMs)));

// השלב נגזר מרגע השליחה, ולכן הוא נכון גם אחרי יציאה מהמסך, רענון או טלפון נעול
export function useStage(sentAt) {
  const [, tick] = useState(0);
  const stage = sentAt === null ? null : stageAt(sentAt, Date.now());
  useEffect(() => {
    if (stage === null || stage === LAST) return undefined;
    const update = () => tick((n) => n + 1);
    const timer = setTimeout(update, Math.max(0, sentAt + (stage + 1) * KITCHEN.stageMs - Date.now()));
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  });
  return stage;
}
