import { useEffect, useRef, useState } from 'react';
import { KITCHEN_ON, ROOM } from './config.js';
import { loadLink } from './useKitchenLink.js';

const KEY = `grand-table:kitchen:${ROOM}`;
const SERVED = 3;
const RETRY_MS = 4000;

function loadHidden() {
  try {
    const ids = JSON.parse(window.localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}

export function useKitchenOrders() {
  const [all, setAll] = useState([]);
  const [line, setLine] = useState(KITCHEN_ON ? 'connecting' : 'off');
  const [hiddenIds, setHidden] = useState(loadHidden);
  const [arrived, setArrived] = useState('');
  const api = useRef(null);
  const known = useRef(null);

  useEffect(() => {
    if (!KITCHEN_ON) return undefined;
    let active = true;
    let stop = () => {};
    let retry;
    const again = () => {
      if (!active) return;
      stop();
      setLine('lost');
      clearTimeout(retry);
      retry = setTimeout(connect, RETRY_MS);
    };
    function connect() {
      loadLink().then((link) => {
        if (!active) return;
        api.current = link;
        stop = link.watchKitchen((orders, live) => {
          setAll(orders);
          setLine((was) => (live ? 'live' : was === 'connecting' ? was : 'lost'));
        }, again);
      }).catch(again);
    }
    connect();
    const offline = () => setLine('lost');
    window.addEventListener('offline', offline);
    return () => {
      active = false;
      clearTimeout(retry);
      stop();
      window.removeEventListener('offline', offline);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(hiddenIds));
    } catch {
      // אחסון חסום: ההסתרה נשמרת עד סגירת הדף
    }
  }, [hiddenIds]);

  const active = all.filter((o) => o.stage < SERVED);
  const orders = active.filter((o) => !hiddenIds.includes(o.id));

  // "המטבח קיבל" נכתב רק אחרי שההזמנה באמת מוצגת על מסך פתוח
  useEffect(() => {
    const confirm = () => {
      if (document.visibilityState !== 'visible') return;
      for (const o of orders) if (o.stage < 0 && !o.cancelled && !o.pending) api.current.setStage(o.id, 0).catch(() => {});
    };
    confirm();
    document.addEventListener('visibilitychange', confirm);
    return () => document.removeEventListener('visibilitychange', confirm);
  }, [all, hiddenIds]);

  useEffect(() => {
    if (line !== 'live') return;
    const fresh = known.current && orders.filter((o) => !known.current.has(o.id));
    if (fresh?.length) setArrived(`הזמנה חדשה: ${fresh.map((o) => o.number).join(', ')}`);
    known.current = new Set(all.map((o) => o.id));
  }, [all, line]);

  return {
    orders,
    line,
    arrived,
    hidden: active.some((o) => hiddenIds.includes(o.id)),
    advance: (id, stage) => api.current.setStage(id, stage).catch(() => {}),
    hide: (id) => setHidden((ids) => [...ids, id]),
    hideAll: () => setHidden((ids) => [...new Set([...ids, ...orders.map((o) => o.id)])]),
    showAll: () => setHidden([]),
  };
}
