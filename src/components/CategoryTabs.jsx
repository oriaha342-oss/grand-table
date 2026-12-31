import { useEffect, useRef } from 'react';
import Pressable from './Pressable.jsx';
import './CategoryTabs.css';

export default function CategoryTabs({ categories, active, onSelect }) {
  const ref = useRef(null);
  useEffect(() => {
    const row = ref.current;
    const tab = row?.querySelector('[aria-current="true"]');
    if (!tab) return;
    const a = row.getBoundingClientRect();
    const b = tab.getBoundingClientRect();
    row.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2) });
  }, [active]);
  return (
    <nav className="tabs" ref={ref} aria-label="קטגוריות">
      {categories.map((c) => (
        <Pressable key={c.id} className={`tabs__tab ${active === c.id ? 'is-active' : ''}`} aria-current={active === c.id ? 'true' : undefined} onClick={() => onSelect(c.id)}>
          {c.recommended && <span className="tabs__dot" aria-hidden="true" />}
          {c.name}
          {c.recommended && <span className="tabs__badge">מומלץ</span>}
        </Pressable>
      ))}
    </nav>
  );
}
