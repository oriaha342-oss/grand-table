import { NOTE_MAX } from '../data/menu.js';
import { branchById, cartLines, DAYS, TIMES } from '../state/selectors.js';

const two = (n) => String(n).padStart(2, '0');
const isoOf = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};

// מספר שנגזר מרגע האישור, כדי שלכל הזמנה במטבח יהיה מספר משלה
export const orderNumber = (approvedAt) => `GT-${1000 + (Math.floor((approvedAt ?? 0) / 1000) % 9000)}`;

// ההזמנות גלויות לכל מי שמכיר את הכתובת: מספר טלפון או מייל שנכתבו בהערה לא יוצאים מהטלפון
const withoutDetails = (note) => note.replace(/\S+@\S+/g, '').replace(/\+?\d(?:[\s().-]*\d){6,}/g, '').replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX);

export const writeOrder = ({ branch, date, time, guests, cart, note, approvedAt }, atTable) =>
  ({ number: orderNumber(approvedAt), branch, date: isoOf(date), time, guests, cart, note: withoutDetails(note), atTable });

// כל אחד יכול לכתוב לשירות, ולכן מסך המטבח מציג רק מה שנראה כמו הזמנה אמיתית מהתפריט
export function readOrder(id, o, pending) {
  const lines = cartLines(o.cart ?? {}).filter(({ qty }) => Number.isInteger(qty) && qty > 0 && qty < 100);
  const branch = branchById(o.branch);
  if (!branch || !TIMES.includes(o.time) || !/^GT-\d{4}$/.test(o.number) || lines.length === 0 || !o.sentAt) return null;
  const day = DAYS.find((d) => isoOf(d.date) === o.date);
  const [, month, date] = String(o.date).split('-').map(Number);
  return { id, pending, lines, branch, number: o.number, day: day?.label ?? `${date}.${month}`, time: o.time, guests: o.guests, note: withoutDetails(String(o.note ?? '')), atTable: o.atTable, sentAt: o.sentAt.toMillis(), stage: o.stage, cancelled: o.cancelled };
}
