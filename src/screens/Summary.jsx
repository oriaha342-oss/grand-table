import AppBar from '../components/AppBar.jsx';
import DishPlate from '../components/DishPlate.jsx';
import Price from '../components/Price.jsx';
import PrimaryButton from '../components/PrimaryButton.jsx';
import ProgressSteps from '../components/ProgressSteps.jsx';
import QuantityControl from '../components/QuantityControl.jsx';
import RecommendationCard from '../components/RecommendationCard.jsx';
import SecondaryButton from '../components/SecondaryButton.jsx';
import TableDetails from '../components/TableDetails.jsx';
import { useApp } from '../state/AppContext.jsx';
import { cartLines, cartTotal, isTableReady, recommendationOf } from '../state/selectors.js';
import './screens.css';

export default function Summary() {
  const { state, dispatch, nav } = useApp();
  const lines = cartLines(state.cart);
  const rec = recommendationOf(state);
  const approve = () => {
    dispatch({ type: 'approve' });
    nav.push('confirm');
  };
  return (
    <>
      <AppBar title="בדקו שהכול נכון" onBack={nav.back} />
      <ProgressSteps current={3} />
      <div className="body body--safe stack">
        <TableDetails state={state} onChange={(screen) => nav.push(screen, true)} />
        <div className="card">
          {lines.length === 0 && (
            <div className="empty">
              <p>אין מנות בהזמנה</p>
              <SecondaryButton onClick={nav.back}>חזרה לתפריט</SecondaryButton>
            </div>
          )}
          <ul>
            {lines.map(({ dish, qty }) => (
              <li className="line" key={dish.id}>
                <DishPlate dish={dish} small />
                <div className="line__text">
                  <p className="line__name">{dish.name}</p>
                  <Price value={dish.price * qty} className="line__price" />
                </div>
                <QuantityControl value={qty} onChange={(delta) => dispatch({ type: 'qty', id: dish.id, delta })} lessLabel={`להפחית ${dish.name}`} moreLabel={`להוסיף עוד ${dish.name}`} />
              </li>
            ))}
          </ul>
        </div>
        {rec && (
          <RecommendationCard
            {...rec}
            onAdd={() => dispatch({ type: 'recommend', decision: 'added' })}
            onSkip={() => dispatch({ type: 'recommend', decision: 'skipped' })}
            onUndo={() => dispatch({ type: 'undo-recommend' })}
          />
        )}
        <p className="total"><span>סה״כ</span><Price value={cartTotal(state.cart)} /></p>
        <PrimaryButton disabled={lines.length === 0 || !isTableReady(state)} onClick={approve}>אישור הזמנה</PrimaryButton>
      </div>
    </>
  );
}
