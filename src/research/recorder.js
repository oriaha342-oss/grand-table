import { currentEntry } from '../state/reducer.js';
import { DAYS, hasCategory, recommendationOf } from '../state/selectors.js';

const params = new URLSearchParams(window.location.search);
export const TEST_MODE = params.get('test') === '1';
// במצב מחקר ההזמנה המהירה מוסתרת, כי היא מדלגת על המסכים הנמדדים. club=1 מציג אותה
export const CLUB_VISIBLE = !TEST_MODE || params.get('club') === '1';
// להצגה בכיתה: השליחה למטבח פתוחה בכל שעה, בלי הקלטה
export const DEMO_MODE = !TEST_MODE && params.get('demo') === '1';
export const RESULTS_REQUESTED = TEST_MODE && params.get('results') === '1';

const KEY = 'grand-table:research'; // ההרצה הנוכחית
const RUNS_KEY = 'grand-table:research:runs'; // הרצות קודמות
// מי שעזב באמצע ולא נגע במסך זמן כזה כבר לא ימשיך: התחלה מהפתיחה היא של אדם אחר
const ABANDONED_MS = 5 * 60 * 1000;
const empty = () => ({
  startedAt: null,
  lastAt: null, // הפעולה האחרונה של המשתתף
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

// פתיחה וסגירה של מסך הבית בלבד אינן הרצה
const isRun = (run) => run.branchAt !== null || run.approvedAt !== null || run.screens.some((s) => s.screen !== 'home');

let memoryRuns = [];
function loadRuns() {
  try {
    const raw = window.localStorage.getItem(RUNS_KEY);
    return raw ? JSON.parse(raw).map((run) => ({ ...empty(), ...run })) : memoryRuns;
  } catch {
    return memoryRuns;
  }
}

let data = load();
// הרצה שהושלמה ננעלת בטעינה מחדש, כדי שכניסה לצפייה בתוצאות לא תשנה אותה
let frozen = data.approvedAt !== null;

function save() {
  // לשונית ישנה שנסגרת לא תדרוס הרצה חדשה יותר
  const stored = load();
  if (isRun(stored) && stored.startedAt !== data.startedAt) archive([stored]);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // אחסון חסום: הנתונים נשארים בזיכרון עד סגירת הדף
  }
}

// שום הרצה לא נדרסת: גם זו שבזיכרון וגם זו שנשמרה, אולי מלשונית אחרת, עוברות לרשימה. אותה הרצה מזוהה לפי רגע ההתחלה
function archive(list = [data, load()]) {
  const runs = new Map(loadRuns().map((run) => [run.startedAt, run]));
  for (const run of list) if (isRun(run)) runs.set(run.startedAt, run);
  memoryRuns = [...runs.values()].sort((a, b) => a.startedAt - b.startedAt);
  try {
    window.localStorage.setItem(RUNS_KEY, JSON.stringify(memoryRuns));
  } catch {
    // אחסון חסום: הרשימה נשארת בזיכרון עד סגירת הדף
  }
}

// יציאה ממסך הפתיחה אחרי הזמנה שהסתיימה או ננטשה היא משתתף חדש, גם בלי לחיצה על "משתתף חדש".
// לפני אישור, חזרה לפתיחה או רענון הם עדיין אותו משתתף
function startsNewRun(prev, screen) {
  if (!TEST_MODE || screen === 'results' || !prev || currentEntry(prev).screen !== 'home') return false;
  if (frozen) return true;
  return isRun(data) && Date.now() - (data.lastAt ?? data.screens.at(-1).enter) > ABANDONED_MS;
}

const recording = () => TEST_MODE && !frozen;
const closeScreen = (now) => {
  const last = data.screens[data.screens.length - 1];
  if (last && last.exit === null) last.exit = now;
};

export const recorder = {
  observe(prev, state) {
    const now = Date.now();
    const { id, screen } = currentEntry(state);
    if (startsNewRun(prev, screen) && currentEntry(prev).id !== id) {
      archive();
      data = empty();
      frozen = false;
    }
    if (!recording()) return;
    if (screen !== 'results' && screen !== 'home') data.lastAt = now;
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
    // לחיצה בפתיחה עוד לא אומרת מי התחיל
    if (screen !== 'home') data.lastAt = Date.now();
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
  // יציאה למסך הפתיחה אחרי הזמנה: ההרצה הסתיימה, וההזמנה הבאה תפתח אחרת
  finish() {
    if (!recording()) return;
    closeScreen(Date.now());
    data.finished = true;
    save();
    frozen = true;
  },
  // משתתף חדש: ההרצה הנוכחית עוברת לרשימה
  reset() {
    archive();
    data = empty();
    frozen = false;
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // אין מה לנקות
    }
  },
  clear() {
    data = empty();
    memoryRuns = [];
    frozen = false;
    try {
      window.localStorage.removeItem(KEY);
      window.localStorage.removeItem(RUNS_KEY);
    } catch {
      // אין מה לנקות
    }
  },
  read: () => data,
  // כל ההרצות לפי הסדר, כולל הנוכחית
  runs() {
    const runs = new Map(loadRuns().map((run) => [run.startedAt, run]));
    for (const run of [data, load()]) if (isRun(run)) runs.set(run.startedAt, run);
    return [...runs.values()].sort((a, b) => a.startedAt - b.startedAt);
  },
};

if (TEST_MODE) window.addEventListener('pagehide', () => recorder.leave());
