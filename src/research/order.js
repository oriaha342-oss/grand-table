import { branchById, cartLines, cartTotal, formatGuests } from '../state/selectors.js';

const fullDay = new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long' });
const hour = new Intl.DateTimeFormat('he-IL', { hour: '2-digit', minute: '2-digit' });

// מה המשתתף הזמין, למסך התוצאות בלבד. לא נכנס לשש השורות שמועתקות
export function orderRecord({ approvedAt, order, screens }) {
  if (approvedAt === null) return { status: 'none' };
  const last = screens.filter((s) => ['confirm', 'waiting', 'status'].includes(s.screen)).at(-1);
  const sent = last?.screen === 'status' ? `כן, בשעה ${hour.format(last.enter)}` : 'לא';
  // הרצה מלפני שהפירוט נוסף
  if (!order) return { status: 'missing', sent };
  return {
    status: 'full',
    sent,
    lines: cartLines(order.cart),
    total: cartTotal(order.cart),
    table: [branchById(order.branch).name, fullDay.format(new Date(order.date)), order.time, formatGuests(order.guests)].join(' · '),
  };
}
