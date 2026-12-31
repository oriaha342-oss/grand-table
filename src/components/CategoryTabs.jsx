import { useRef } from 'react';
import Pressable from './Pressable.jsx';
import { useRowScroll } from './useRowScroll.js';
import './CategoryTabs.css';

export default function CategoryTabs({ categories, active, onSelect }) {
  const ref = useRef(null);
  useRowScroll(ref, active);
  return (
    <nav className="tabs" ref={ref} aria-label="קטגוריות">
      {categories.map((c) => (
        <Pressable key={c.id} className={`tabs__tab ${active === c.id ? 'is-active' : ''}`} aria-current={active === c.id ? 'true' : undefined} onClick={(e) => onSelect(c.id, e.detail === 0)}>
          {c.recommended && <span className="tabs__dot" aria-hidden="true" />}
          {c.name}
          {c.recommended && <span className="tabs__badge">מומלץ</span>}
        </Pressable>
      ))}
    </nav>
  );
}
