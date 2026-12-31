import { AnimatePresence } from 'framer-motion';
import AppBar from '../components/AppBar.jsx';
import CartBar from '../components/CartBar.jsx';
import CategoryTabs from '../components/CategoryTabs.jsx';
import DishCard from '../components/DishCard.jsx';
import LinkButton from '../components/LinkButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import { ALLERGENS } from '../data/menu.js';
import { photoOf } from '../data/dishPhotos.js';
import { CATEGORY_PHOTOS } from '../data/sushiPhotos.js';
import { useApp } from '../state/AppContext.jsx';
import { branchById, cartCount, cartTotal, DAYS, dishesOf, formatGuests, sameAsBusiness, visibleCategories } from '../state/selectors.js';
import { useMenuScroll } from './useMenuScroll.js';
import './screens.css';

const isFeatured = (dish) => dish.tags.includes('house');
// מנה עם צילום פותחת את הקטגוריה
const withLeadFirst = (dishes) => [...dishes.filter((d) => photoOf(d.id)), ...dishes.filter((d) => !photoOf(d.id))];

export default function Dishes({ edit, focus }) {
  const { state, dispatch, nav } = useApp();
  const categories = visibleCategories(state.day, state.time);
  const { body, active, onScroll, goTo } = useMenuScroll(categories.map((c) => c.id), focus);
  const count = cartCount(state.cart);

  const when = state.time ? [DAYS[state.day].label, state.time] : ['לא נבחרה שעה'];
  return (
    <>
      <AppBar title="מה תרצו להזמין?" onBack={nav.back} />
      <ProgressSteps current={2} />
      <div className="body menu-body" ref={body} onScroll={onScroll}>
        <div className="menu-context">
          <p>{[branchById(state.branch).name, ...when, formatGuests(state.guests)].join(' · ')}</p>
          <LinkButton aria-label="שינוי פרטי השולחן" onClick={() => nav.push('table', true)}>שינוי</LinkButton>
        </div>
        <p className="menu-notice">{ALLERGENS}</p>
        <CategoryTabs categories={categories} active={active} onSelect={goTo} />
        {categories.map((c) => (
          <section key={c.id} className="menu-section" data-category={c.id} aria-label={c.name}>
            {CATEGORY_PHOTOS[c.id] && <img className="menu-photo" src={CATEGORY_PHOTOS[c.id]} alt="" draggable="false" />}
            <h2 className="section-title" tabIndex={-1} data-landing data-start={c.id === focus || undefined}>{c.name}</h2>
            {c.note && <p className="menu-section__note">{c.note}</p>}
            {[dishesOf(c.id).filter(isFeatured), withLeadFirst(dishesOf(c.id).filter((d) => !isFeatured(d)))].map((dishes, i) => dishes.length > 0 && (
              <ul key={i} className={`menu-list ${i === 0 ? 'menu-list--featured' : ''}`}>
                {dishes.map((d) => <DishCard key={d.id} dish={d} qty={state.cart[d.id] ?? 0} onChange={(delta) => dispatch({ type: 'qty', id: d.id, delta })} onBusiness={sameAsBusiness(d, state.day, state.time) ? (moveFocus) => goTo('business', moveFocus) : undefined} />)}
              </ul>
            ))}
          </section>
        ))}
        <p className="fine menu-allergens">{ALLERGENS}</p>
      </div>
      <AnimatePresence initial={false}>
        {count > 0 && <CartBar key="cart" count={count} total={cartTotal(state.cart)} onContinue={() => (edit ? nav.finishEdit() : nav.push('summary'))} />}
      </AnimatePresence>
    </>
  );
}
