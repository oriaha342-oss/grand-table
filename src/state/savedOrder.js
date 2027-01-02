import { TABLE_NUMBER } from '../data/menu.js';
import { DEMO_MODE, recorder, TEST_MODE } from '../research/recorder.js';
import { ROOM } from '../kitchen/config.js';
import { entry, initialState, orderFields } from './reducer.js';
import { branchById, DAYS, dishById, TIMES } from './selectors.js';
import { sendWindowOf } from './sendWindow.js';

// הזמנה שאושרה נשמרת בטלפון עד מועד ההזמנה, ואחרי השליחה עד שרואים שהיא מוכנה. ביטול מוחק אותה.
// מפתח נפרד לכל מצב ולכל חדר, כדי שהזמנה מהדגמה רגילה לא תופיע אצל משתתף במבחן
const KEY = `grand-table:order${TEST_MODE ? ':test' : DEMO_MODE ? ':demo' : ''}${ROOM === 'main' ? '' : `:room:${ROOM}`}`;
const SCREENS = ['confirm', 'waiting', 'status'];
// הקוד שעל השולחן הוא קישור לאתר עם מספר השולחן, והוא פותח את ההזמנה שמחכה בטלפון
const AT_TABLE = new URLSearchParams(window.location.search).get('table') === String(TABLE_NUMBER);

export function forgetOrder() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // אין מה לנקות
  }
}

// חבר המועדון לא נשמר, רק ההזמנה עצמה
export function rememberOrder(upcoming) {
  // במבחן השליחה מסיימת את ההזמנה, כמו תמיד
  if (!upcoming || (TEST_MODE && upcoming.sentAt)) return forgetOrder();
  try {
    window.localStorage.setItem(KEY, JSON.stringify(upcoming));
  } catch {
    // אחסון חסום: ההזמנה נשארת בזיכרון עד סגירת הדף
  }
}

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw);
    const dishes = Object.keys(o.cart);
    const valid = SCREENS.includes(o.screen) && branchById(o.branch) && DAYS.some((d) => d.date === o.date) && TIMES.includes(o.time) && o.guests >= 1 && (dishes.length > 0 || !TEST_MODE) && dishes.every(dishById) && o.rec;
    const live = TEST_MODE ? recorder.read().approvedAt !== null : sendWindowOf(o) !== 'passed';
    if (!valid || !live) throw new Error('הזמנה לא תקפה');
    return { ...o, note: String(o.note ?? '') };
  } catch {
    forgetOrder();
    return null;
  }
}

// במבחן רענון מחזיר למסך שבו היו. באתר הרגיל נפתח מסך הפתיחה, וההזמנה מחכה בו בכרטיס
export function restoredState() {
  const upcoming = load();
  if (!upcoming) return null;
  if (AT_TABLE) return { ...initialState(), ...orderFields(upcoming), upcoming, atTable: true, stack: [entry(upcoming.sentAt ? 'status' : 'waiting')], transition: { kind: 'instant' } };
  if (!TEST_MODE) return { ...initialState(), upcoming, transition: { kind: 'instant' } };
  return { ...initialState(), ...orderFields(upcoming), upcoming, stack: [entry(upcoming.screen)], transition: { kind: 'instant' } };
}
