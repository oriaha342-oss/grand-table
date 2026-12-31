import { recorder, TEST_MODE } from '../research/recorder.js';
import { TABLE_NUMBER } from '../data/menu.js';
import { entry, initialState } from './reducer.js';
import { branchById, DAYS, dishById, TIMES } from './selectors.js';

// הזמנה שאושרה ועוד לא נשלחה למטבח שורדת רענון. אחרי השליחה היא נמחקת, ורענון פותח את מסך הפתיחה.
// מפתח נפרד לכל מצב, כדי שהזמנה מהדגמה רגילה לא תופיע אצל משתתף במבחן
const KEY = TEST_MODE ? 'grand-table:order:test' : 'grand-table:order';
const SCREENS = ['confirm', 'waiting'];
// מחוץ למבחן ההזמנה פגה, כדי שמבקר לא ייתקע בה. במבחן רק "משתתף חדש" או שליחה מוחקים אותה
const TTL_MS = 30 * 60 * 1000;

// הקוד שעל השולחן הוא קישור לאתר עם מספר השולחן, והוא פותח את ההזמנה שמחכה בטלפון
const AT_TABLE = new URLSearchParams(window.location.search).get('table') === String(TABLE_NUMBER);

let savedAt = null;

export function forgetOrder() {
  savedAt = null;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // אין מה לנקות
  }
}

// חבר המועדון לא נשמר, רק ההזמנה עצמה
export function rememberOrder(screen, { branch, day, time, guests, cart, note, rec }) {
  if (screen === 'status') return forgetOrder();
  if (!SCREENS.includes(screen)) return;
  savedAt ??= Date.now();
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ savedAt, screen, branch, date: DAYS[day].date, time, guests, cart, note, rec }));
  } catch {
    // אחסון חסום: ההזמנה נשארת בזיכרון עד סגירת הדף
  }
}

export function restoredState() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    const day = DAYS.find((d) => d.date === o.date)?.index;
    const dishes = Object.keys(o.cart);
    const valid = SCREENS.includes(o.screen) && branchById(o.branch) && day !== undefined && TIMES.includes(o.time) && o.guests >= 1 && dishes.length > 0 && dishes.every(dishById) && o.rec;
    const live = TEST_MODE ? recorder.read().approvedAt !== null : Date.now() - o.savedAt < TTL_MS;
    if (!valid || !live) throw new Error('הזמנה לא תקפה');
    savedAt = o.savedAt;
    return { ...initialState(), stack: [entry(AT_TABLE ? 'waiting' : o.screen)], transition: { kind: 'instant' }, branch: o.branch, day, time: o.time, guests: o.guests, cart: o.cart, note: String(o.note ?? ''), rec: o.rec, approved: true, atTable: AT_TABLE };
  } catch {
    forgetOrder();
    return null;
  }
}
