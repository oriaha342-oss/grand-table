import { useEffect, useState } from 'react';
import { KITCHEN_ON } from './config.js';
import { writeOrder } from './order.js';

const FRESH_MS = 5000;
const SLOW_MS = 8000;
const RETRY_MS = 4000;
const START = { delivered: false, slow: false, stage: null };

// שולח את ההזמנה כשלוחצים "שלחו למטבח", וממשיך לעקוב אחריה בכל מסך.
// delivered: השירות אישר שקיבל. stage: מה שמסך המטבח עצמו דיווח, או null
export function useKitchenLink(upcoming, atTable, dispatch) {
  const [link, setLink] = useState({ id: null, ...START });
  const id = KITCHEN_ON ? upcoming?.sendId ?? null : null;
  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    let stop = () => {};
    let retry;
    const update = (change) => active && setLink((now) => ({ ...now, ...change }));
    setLink({ id, ...START });
    const slow = setTimeout(() => update({ slow: true }), SLOW_MS);
    const order = writeOrder(upcoming, atTable);
    const connect = (fresh) =>
      import('./link.js').then(({ follow }) => {
        if (!active) return;
        stop = follow(id, order, fresh, ({ stage, cancelled }) => {
          if (!active) return;
          if (cancelled) dispatch({ type: 'unsent', id });
          else update({ delivered: true, stage: stage < 0 ? null : stage });
        }, again);
      }).catch(again);
    // תקלה בטעינה או בשליחה: מנסים שוב, ובודקים קודם אם ההזמנה כבר הגיעה
    function again() {
      if (!active) return;
      stop();
      update({ slow: true });
      clearTimeout(retry);
      retry = setTimeout(() => connect(false), RETRY_MS);
    }
    connect(Date.now() - upcoming.sentAt < FRESH_MS);
    return () => {
      active = false;
      clearTimeout(slow);
      clearTimeout(retry);
      stop();
    };
  }, [id]);
  return link.id === id || !id ? link : { id, ...START };
}

export const loadLink = () => (KITCHEN_ON ? import('./link.js') : Promise.reject(new Error('אין חיבור למטבח')));
