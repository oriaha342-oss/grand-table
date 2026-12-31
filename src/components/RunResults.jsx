import { useState } from 'react';
import { SCREEN_NAMES } from '../data/screenNames.js';
import { SCORECARD } from '../data/scorecard.js';
import { computeMetrics, copyText, scorecardValues, toClipboardText } from '../research/metrics.js';
import { useApp } from '../state/AppContext.jsx';
import OrderRecord from './OrderRecord.jsx';
import PrimaryButton from './PrimaryButton.jsx';

// תוצאות של הרצה אחת: שש השורות להעתקה, ההזמנה והפירוט
export default function RunResults({ data }) {
  const { dispatch } = useApp();
  const [copied, setCopied] = useState(null);
  const metrics = computeMetrics(data);
  const values = scorecardValues(metrics);
  const time = (name) => Math.round(data.screens.filter((s) => s.screen === name).reduce((sum, s) => sum + ((s.exit ?? s.enter) - s.enter), 0) / 1000);

  const copy = async () => {
    const ok = await copyText(toClipboardText(values));
    setCopied(ok);
    dispatch({ type: 'say', text: ok ? 'הערכים הועתקו' : 'ההעתקה נכשלה' });
  };

  return (
    <div className="stack run__body">
      <div className="card">
        <table className="results" data-testid="scorecard">
          <tbody>
            {SCORECARD.map(({ row, label, metric }, i) => (
              <tr key={row}><th scope="row" className="num">{row}</th><td className={metric ? '' : 'is-empty'}>{label}</td><td className="num">{values[i]}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <PrimaryButton onClick={copy}>{copied ? 'הועתק' : copied === false ? 'ההעתקה נכשלה, נסו שוב' : 'העתקה'}</PrimaryButton>
      <p className="fine">הדביקו בשורה 22 לפני שממלאים את התצפיות. ההדבקה מרוקנת את שורות 24, 26 ו-27.</p>
      <OrderRecord data={data} />
      <div className="card">
        <table className="results" data-testid="extra">
          <tbody>
            <tr><td>לחיצות על חזרה</td><td className="num">{metrics.backs}</td></tr>
            <tr><td>זמן החלטה בכרטיס ההמלצה, בשניות</td><td className="num">{metrics.secondsToDecision}</td></tr>
          </tbody>
        </table>
      </div>
      <details className="card">
        <summary className="link">פירוט לפי מסך</summary>
        <table className="results" data-testid="screens">
          <thead><tr><th>מסך</th><th>שניות</th><th>לחיצות</th></tr></thead>
          <tbody>
            {Object.entries(SCREEN_NAMES).map(([id, name]) => <tr key={id}><td>{name}</td><td className="num">{time(id)}</td><td className="num">{data.clicks[id] ?? 0}</td></tr>)}
          </tbody>
        </table>
      </details>
    </div>
  );
}
