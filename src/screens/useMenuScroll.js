import { animate, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { DUR, SWIPE, SWIPE_STEP, t } from '../motion/config.js';

const SPY_OFFSET = 24;

// קושר בין הגלילה במסך המנות, הלשונית הפעילה וההחלקה הצידה
export function useMenuScroll(ids) {
  const reduced = useReducedMotion();
  const body = useRef(null);
  const jump = useRef(null); // גלילה יזומה: עד שהיא נגמרת, המיקום לא משנה את הלשונית
  const [active, setActive] = useState(ids[0]);
  const live = useRef();
  live.current = { ids, active: ids.includes(active) ? active : ids[0] };

  const tabsHeight = () => body.current.querySelector('.tabs').offsetHeight;
  const sections = () => [...body.current.querySelectorAll('[data-category]')];
  const release = () => {
    jump.current?.stop();
    jump.current = null;
  };

  const onScroll = () => {
    const el = body.current;
    if (!el || jump.current) return;
    const line = el.scrollTop + tabsHeight() + SPY_OFFSET;
    const all = sections();
    const atEnd = el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const hit = atEnd ? all.at(-1) : (all.filter((s) => s.offsetTop <= line).at(-1) ?? all[0]);
    setActive(hit.dataset.category);
  };

  const goTo = (id) => {
    const el = body.current;
    const target = sections().find((s) => s.dataset.category === id);
    if (!target) return;
    release();
    setActive(id);
    const top = Math.min(target.offsetTop - tabsHeight(), el.scrollHeight - el.clientHeight);
    jump.current = animate(el.scrollTop, top, {
      ...t(reduced ? 0 : DUR.jump),
      onUpdate: (y) => (el.scrollTop = y),
      // פריים נוסף, כדי שאירוע הגלילה האחרון לא יחליף את הלשונית שנבחרה
      onComplete: () => requestAnimationFrame(() => requestAnimationFrame(() => (jump.current = null))),
    });
  };
  const go = useRef();
  go.current = goTo;

  useEffect(() => {
    const el = body.current;
    let start = null;
    let swiped = false;
    const down = (e) => {
      release();
      swiped = false;
      start = null;
      const box = el.getBoundingClientRect();
      const fromEdge = Math.min(e.clientX - box.left, box.right - e.clientX);
      // קצה המסך שמור למחוות החזרה של הטלפון, והלשוניות נגררות בעצמן
      if (e.isPrimary && fromEdge > SWIPE.edge && !e.target.closest('.tabs')) start = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    };
    const up = (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const quick = e.timeStamp - start.at <= SWIPE.maxMs;
      start = null;
      if (!quick || Math.abs(dx) < SWIPE.distance || Math.abs(dx) < Math.abs(dy) * SWIPE.ratio) return;
      swiped = true;
      const { ids: order, active: now } = live.current;
      const next = order[order.indexOf(now) + SWIPE_STEP[dx > 0 ? 'right' : 'left']];
      if (next) go.current(next);
    };
    const cancel = () => (start = null);
    // החלקה שמתחילה על "+" לא מוסיפה מנה
    const click = (e) => {
      if (!swiped) return;
      swiped = false;
      e.preventDefault();
      e.stopPropagation();
    };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    el.addEventListener('wheel', release, { passive: true });
    el.addEventListener('click', click, true);
    return () => {
      release();
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      el.removeEventListener('wheel', release);
      el.removeEventListener('click', click, true);
    };
  }, []);

  return { body, active: live.current.active, onScroll, goTo };
}
