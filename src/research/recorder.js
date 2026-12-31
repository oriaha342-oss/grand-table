import { currentEntry } from '../state/reducer.js';
import { DAYS, hasCategory, recommendationOf } from '../state/selectors.js';

const params = new URLSearchParams(window.location.search);
export const TEST_MODE = params.get('test') === '1';
// במצב מחקר ההזמנה המהירה מוסתרת, כי היא מדלגת על המסכים הנמדדים. club=1 מציג אותה
export const CLUB_VISIBLE = !TEST_MODE || params.get('club') === '1';
// להצגה בכיתה: השליחה למטבח פתוחה בכל שעה, בלי הקלטה
export const DEMO_MODE = !TEST_MODE && params.get('demo') === '1';
export const RESULTS_REQUESTED = TEST_MODE && params.get('results') === '1';

const KEY = 'grand-table:research';
const empty = () => ({
  startedAt: null,
  screens: [], // { screen, enter, exit }
  clicks: {},
  branchAt: null,
  approvedAt: null,
  dishesAt: null,
  sushiAt: null,
  rec: { shownAt: null, firstDecisionAt: null, decision: null },
  backs: 0,
  order: null, // ההזמנה שאושרה: { branch, date, time, guests, cart }
  finished: false,
});

function load() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty();
  } catch {
    return empty();
  }
}

let data = load();
// הרצה שהושלמה ננעלת בטעינה מחדש, כדי שכניסה לצפייה בתוצאות לא תשנה אותה
let frozen = data.approvedAt !== null;

function save() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // אחסון חסום: הנתונים נשארים בזיכרון עד סגירת הדף
  }
}

const recording = () => TEST_MODE && !frozen;
const closeScreen = (now) => {
  const last = data.screens[data.screens.length - 1];
  if (last && last.exit === null) last.exit = now;
};

export const recorder = {
  observe(prev, state) {
    if (!recording()) return;
    const now = Date.now();
    const { id, screen } = currentEntry(state);
    if (!prev || currentEntry(prev).id !== id) {
      closeScreen(now);
      if (screen !== 'results') {
        data.startedAt ??= now;
        data.screens.push({ screen, enter: now, exit: null });
      }
      if (screen === 'dishes') data.dishesAt ??= now;
    }
    if (state.branch) data.branchAt ??= now;
    // שינוי הזמנה שכבר אושרה לא נוגע במדדים של הבחירה הראשונה
    const choosing = data.approvedAt === null;
    if (choosing && hasCategory(state.cart, 'sushi')) data.sushiAt ??= now;
    if (choosing && screen === 'summary' && recommendationOf(state)) data.rec.shownAt ??= now;
    if (choosing && state.rec.decision !== data.rec.decision && (prev || state.rec.decision)) {
      data.rec.decision = state.rec.decision;
      if (state.rec.decision) data.rec.firstDecisionAt ??= now;
    }
    if (state.approved) {
      data.approvedAt ??= now;
      // בלי הערה חופשית, כדי שלא יישמר פרט אישי
      const { branch, day, time, guests, cart } = state;
      data.order = { branch, date: DAYS[day].date, time, guests, cart };
    }
    save();
  },
  click(screen) {
    if (!recording() || screen === 'results') return;
    data.clicks[screen] = (data.clicks[screen] ?? 0) + 1;
    save();
  },
  back() {
    if (!recording()) return;
    data.backs += 1;
    save();
  },
  leave() {
    if (!recording()) return;
    closeScreen(Date.now());
    save();
  },
  // הזמנה ששוחזרה אחרי רענון ממשיכה להירשם עד השליחה למטבח
  resume() {
    frozen = data.finished;
  },
  // יציאה למסך הפתיחה אחרי הזמנה: ההרצה הסתיימה, ורק "משתתף חדש" מתחיל אחרת
  finish() {
    if (!recording()) return;
    closeScreen(Date.now());
    data.finished = true;
    save();
    frozen = true;
  },
  reset() {
    data = empty();
    frozen = false;
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // אין מה לנקות
    }
  },
  read: () => data,
};

if (TEST_MODE) window.addEventListener('pagehide', () => recorder.leave());
