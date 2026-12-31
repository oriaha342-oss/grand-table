import { AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRef, useState } from 'react';
import AppBar from '../components/AppBar.jsx';
import CartBar from '../components/CartBar.jsx';
import CategoryTabs from '../components/CategoryTabs.jsx';
import DishCard from '../components/DishCard.jsx';
import LinkButton from '../components/LinkButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import { useApp } from '../state/AppContext.jsx';
import { branchById, cartCount, cartTotal, DAYS, dishesOf, formatGuests, visibleCategories } from '../state/selectors.js';
import './screens.css';

const isFeatured = (dish) => dish.tags.includes('house');
const SPY_OFFSET = 24;
const SETTLE_MS = 120;

export default function Dishes({ edit }) {
  const { state, dispatch, nav } = useApp();
  const reduced = useReducedMotion();
  const categories = visibleCategories(state.time);
  const [active, setActive] = useState(categories[0].id);
  const body = useRef(null);
  const jumping = useRef(null);
  const count = cartCount(state.cart);

  const tabsHeight = () => body.current.querySelector('.tabs').offsetHeight;
  const sections = () => [...body.current.querySelectorAll('[data-category]')];

  const spy = () => {
    const el = body.current;
    if (!el) return;
    if (jumping.current) {
      // גלילה יזומה מלשונית: ממתינים שתסתיים לפני שמעדכנים לפי מיקום
      clearTimeout(jumping.current);
      jumping.current = setTimeout(() => (jumping.current = null), SETTLE_MS);
      return;
    }
    const line = el.scrollTop + tabsHeight() + SPY_OFFSET;
    const all = sections();
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
    const hit = atEnd && el.scrollTop > 0 ? all.at(-1) : (all.filter((s) => s.offsetTop <= line).at(-1) ?? all[0]);
    setActive(hit.dataset.category);
  };

  const jump = (id) => {
    const target = sections().find((s) => s.dataset.category === id);
    clearTimeout(jumping.current);
    jumping.current = setTimeout(() => (jumping.current = null), SETTLE_MS * 3);
    setActive(id);
    body.current.scrollTo({ top: target.offsetTop - tabsHeight(), behavior: reduced ? 'auto' : 'smooth' });
  };

  const when = state.time ? [DAYS[state.day].label, state.time] : ['לא נבחרה שעה'];
  return (
    <>
      <AppBar title="מה תרצו להזמין?" onBack={nav.back} />
      <ProgressSteps current={2} />
      <div className="body menu-body" ref={body} onScroll={spy}>
        <div className="menu-context">
          <p>{[branchById(state.branch).name, ...when, formatGuests(state.guests)].join(' · ')}</p>
          <LinkButton aria-label="שינוי פרטי השולחן" onClick={() => nav.push('table', true)}>שינוי</LinkButton>
        </div>
        <CategoryTabs categories={categories} active={active} onSelect={jump} />
        {categories.map((c) => (
          <section key={c.id} className="menu-section" data-category={c.id} aria-label={c.name}>
            <h2 className="section-title">{c.name}</h2>
            {c.note && <p className="menu-section__note">{c.note}</p>}
            {[dishesOf(c.id).filter(isFeatured), dishesOf(c.id).filter((d) => !isFeatured(d))].map((dishes, i) => dishes.length > 0 && (
              <ul key={i} className={`menu-list ${i === 0 ? 'menu-list--featured' : ''}`}>
                {dishes.map((d) => <DishCard key={d.id} dish={d} qty={state.cart[d.id] ?? 0} onChange={(delta) => dispatch({ type: 'qty', id: d.id, delta })} />)}
              </ul>
            ))}
          </section>
        ))}
      </div>
      <AnimatePresence initial={false}>
        {count > 0 && <CartBar key="cart" count={count} total={cartTotal(state.cart)} onContinue={() => (edit ? nav.finishEdit() : nav.push('summary'))} />}
      </AnimatePresence>
    </>
  );
}
