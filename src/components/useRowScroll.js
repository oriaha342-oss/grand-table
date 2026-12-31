import { useEffect } from 'react';

const DRAG_START = 6;

// שורה נגללת אופקית: מרכזת את הפריט הנבחר, ובעכבר אפשר לגרור אותה
export function useRowScroll(ref, selected) {
  useEffect(() => {
    const row = ref.current;
    const item = row?.querySelector('[aria-checked="true"], [aria-current="true"]');
    if (!item) return;
    const a = row.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    row.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2) });
  }, [ref, selected]);

  useEffect(() => {
    const row = ref.current;
    let from = null;
    let dragged = false;
    const down = (e) => {
      dragged = false;
      from = e.pointerType === 'mouse' && e.button === 0 ? { x: e.clientX, left: row.scrollLeft } : null;
    };
    const move = (e) => {
      if (!from) return;
      const dx = e.clientX - from.x;
      if (Math.abs(dx) > DRAG_START) dragged = true;
      if (dragged) row.scrollLeft = from.left - dx;
    };
    const up = () => (from = null);
    // סוף גרירה אינו בחירה
    const click = (e) => {
      if (!dragged) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    };
    const wheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || row.scrollWidth <= row.clientWidth) return;
      e.preventDefault();
      row.scrollLeft -= e.deltaY;
    };
    row.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    row.addEventListener('click', click, true);
    row.addEventListener('wheel', wheel, { passive: false });
    return () => {
      row.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      row.removeEventListener('click', click, true);
      row.removeEventListener('wheel', wheel);
    };
  }, [ref]);
}
