import { orderRecord } from '../research/order.js';
import Price from './Price.jsx';

const EMPTY = { none: 'עוד לא אושרה הזמנה בהרצה הזאת.', missing: 'ההרצה הזאת נעשתה לפני שמסך התוצאות התחיל לשמור את ההזמנה, ולכן אי אפשר להציג את המנות שלה.' };

export default function OrderRecord({ data }) {
  const { status, lines, total, table, sent } = orderRecord(data);
  return (
    <section className="card order-record" data-testid="order">
      <h2 className="section-title">מה הוזמן</h2>
      {EMPTY[status] && <p className="order-record__text">{EMPTY[status]}</p>}
      {table && <p className="order-record__text">{table}</p>}
      {status !== 'none' && (
        <table className="results">
          <tbody>
            {lines?.map(({ dish, qty }) => (
              <tr key={dish.id}><td className="num">{qty}</td><td>{dish.name}</td><td><Price value={dish.price * qty} /></td></tr>
            ))}
            {lines && <tr><td colSpan={2}>סה״כ</td><td><Price value={total} /></td></tr>}
            <tr><td colSpan={2}>נשלחה למטבח</td><td>{sent}</td></tr>
          </tbody>
        </table>
      )}
    </section>
  );
}
