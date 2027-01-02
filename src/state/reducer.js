import { GUESTS, HOURS } from '../data/menu.js';
import { DAYS, dishById, formatDishes, formatGuests, isLunch, isTaken, recommendationOf } from './selectors.js';

let nextId = 1;
export const entry = (screen, edit = false, focus = null) => ({ id: nextId++, screen, edit, focus });

export const initialState = (screen = 'home') => ({
  stack: [entry(screen)],
  transition: { kind: 'fade' },
  branch: null,
  day: null,
  time: null,
  guests: GUESTS.initial,
  cart: {},
  note: '', // הערה למטבח
  rec: { decision: null, title: null, dishId: null },
  heldLunch: null, // עסקיות שהוסרו במעבר לשעה מחוץ לצהריים
  lostTime: null, // שעה שהתבטלה כי היא מלאה בסניף או בתאריך החדש
  member: null,
  fromClub: false,
  memberDraft: false, // הזמנה שחבר מועדון מרכיב מהתפריט
  approved: false,
  atTable: false, // נכנסו מהקוד שעל השולחן
  approvedAt: null,
  sentAt: null, // רגע השליחה למטבח
  sendId: null, // מזהה השליחה, חדש בכל שליחה
  simAt: null, // רגע המעבר להדמיה, כשאין מסך מטבח מחובר
  upcoming: null, // ההזמנה שאושרה ומחכה לשליחה
  draft: null, // הזמנה שהתחילו להרכיב לפני שפתחו את השמורה
  announcement: { id: 0, text: '' },
});

// הזמנה ריקה, בלי לזוז מהמסך הנוכחי ובלי לגעת בהזמנה השמורה
const cleared = (state) => ({ ...initialState(), stack: state.stack, transition: state.transition, announcement: state.announcement, upcoming: state.upcoming });

const upcomingOf = ({ branch, day, time, guests, cart, note, rec, approvedAt, sentAt, sendId, simAt }, screen) => ({ screen, branch, date: DAYS[day].date, time, guests, cart, note, rec, approvedAt, sentAt, sendId, simAt });
export const orderFields = ({ branch, date, time, guests, cart, note, rec, approvedAt, sentAt = null, sendId = null, simAt = null }) =>
  ({ branch, day: DAYS.find((d) => d.date === date).index, time, guests, cart, note, rec, approvedAt, sentAt, sendId, simAt, approved: true });

const UNSENT = { sentAt: null, sendId: null, simAt: null };

// ההזמנה השמורה מתעדכנת עם המסך: שליחה רושמת מתי, וביטול השליחה מחזיר להמתנה
function track(state, screen, { at, sendId }) {
  if (!state.approved || !['waiting', 'status'].includes(screen)) return state;
  const sending = { sentAt: state.sentAt ?? at, sendId: state.sentAt ? state.sendId : sendId };
  const next = { ...state, ...(screen === 'status' ? sending : UNSENT) };
  return { ...next, upcoming: upcomingOf(next, screen) };
}

export const currentEntry = (state) => state.stack[state.stack.length - 1];

const say = (state, text) => ({ ...state, announcement: { id: state.announcement.id + 1, text } });

export const LUNCH_NOTE = 'עסקיות זמינות בשעה הזאת!';
export const lostTimeText = (time) => `השעה ${time} לא פנויה בסניף או בתאריך החדש. בחרו שעה אחרת.`;

const setQty = (cart, id, qty) => {
  const next = { ...cart };
  if (qty > 0) next[id] = qty;
  else delete next[id];
  return next;
};

const businessIn = (cart) => Object.fromEntries(Object.entries(cart).filter(([id]) => dishById(id).category === 'business'));

// מעבר לתאריך או לשעה חדשים: בלי שעה פנויה חוזרים לבחור, ומחוץ לשעות העסקיות הן יורדות מההזמנה
function moveTo(state, change) {
  const next = { ...state, ...change, lostTime: null };
  if (!next.time) return next;
  if (isTaken(next.branch, next.day, next.time)) return say({ ...next, time: null, lostTime: next.time }, lostTimeText(next.time));
  if (next.day === null) return next;
  if (isLunch(next.day, next.time)) {
    if (state.heldLunch) return say({ ...next, cart: { ...state.cart, ...state.heldLunch.items }, heldLunch: null }, 'העסקיות הוחזרו להזמנה');
    return isLunch(state.day, state.time) ? next : say(next, LUNCH_NOTE);
  }
  const items = businessIn(state.cart);
  if (Object.keys(items).length === 0) return next;
  const cart = Object.fromEntries(Object.entries(state.cart).filter(([id]) => !items[id]));
  const heldLunch = { items, time: state.time, day: state.day };
  return say({ ...next, cart, heldLunch }, heldLunchText(heldLunch));
}

function changeQty(state, id, delta) {
  const dish = dishById(id);
  const qty = Math.max(0, (state.cart[id] ?? 0) + delta);
  let next = { ...state, cart: setQty(state.cart, id, qty) };
  // הסרה ידנית של הרול המומלץ שקולה לוויתור עליו
  if (qty === 0 && state.rec.decision === 'added' && state.rec.dishId === id) next = { ...next, rec: { ...state.rec, decision: 'skipped' } };
  if (qty === 0) return say(next, `הוסר מההזמנה: ${dish.name}`);
  return say(next, delta > 0 && qty === 1 ? `נוסף להזמנה: ${dish.name}` : `${dish.name}, כמות ${qty}`);
}

export function reducer(state, action) {
  switch (action.type) {
    case 'push':
      return { ...state, stack: [...state.stack, entry(action.screen, action.edit, action.focus)], transition: { kind: 'forward' } };
    case 'replace':
      return track({ ...state, stack: [...state.stack.slice(0, -1), { ...entry(action.screen, action.edit), opened: currentEntry(state).opened }], transition: { kind: action.kind ?? 'forward' } }, action.screen, action);
    case 'open': {
      const { stack, transition, announcement, upcoming, draft, ...rest } = state;
      const next = { ...cleared(state), ...orderFields(upcoming), member: state.member, draft: rest, stack: [...stack, { ...entry(action.screen, action.edit), opened: true }, ...(action.menu ? [entry('dishes', true)] : [])], transition: { kind: action.kind ?? 'forward' } };
      return track(next, action.screen, action);
    }
    case 'pop': {
      const stack = state.stack.slice(0, Math.max(1, action.depth));
      // סגירת ההזמנה השמורה מחזירה את מה שהתחילו להרכיב. חזרה ממסך עריכה בתוכה לא סוגרת אותה
      const closed = state.draft && !stack.some((e) => e.opened);
      return { ...state, ...(closed ? { ...state.draft, draft: null } : {}), stack, transition: { kind: action.instant ? 'instant' : 'back' } };
    }
    case 'branch':
      return moveTo(state, { branch: action.id });
    case 'day':
      return moveTo(state, { day: action.day });
    case 'time':
      return moveTo(state, { time: action.time });
    case 'undo-lunch': {
      const { time, day } = state.heldLunch;
      return moveTo(state, { time, day });
    }
    case 'guests': {
      const guests = Math.min(GUESTS.max, Math.max(GUESTS.min, state.guests + action.delta));
      return say({ ...state, guests }, formatGuests(guests));
    }
    case 'qty':
      return changeQty(state, action.id, action.delta);
    case 'note':
      return { ...state, note: action.text };
    case 'recommend': {
      const shown = recommendationOf(state);
      if (!shown) return state;
      const rec = { decision: action.decision, title: shown.title, dishId: shown.dish.id };
      if (action.decision === 'added') return { ...changeQty(state, shown.dish.id, 1), rec };
      return say({ ...state, rec }, 'דילגתם על ההמלצה');
    }
    case 'undo-recommend': {
      const next = { ...state, rec: { decision: null, title: null, dishId: null } };
      return state.rec.decision === 'added' ? changeQty(next, state.rec.dishId, -1) : next;
    }
    case 'member':
      return state.member === action.id ? state : { ...cleared(state), member: action.id };
    case 'member-menu':
      return state.memberDraft ? state : { ...cleared(state), member: state.member, branch: action.branch, guests: action.guests, fromClub: true, memberDraft: true };
    case 'load-order': {
      const { branch, time, guests, cart } = action.order;
      const { rec, heldLunch, lostTime, note } = initialState();
      return { ...state, branch, day: action.day, time, guests, cart, note, rec, heldLunch, lostTime, fromClub: true, memberDraft: false };
    }
    case 'clear-order':
      return cleared(state);
    case 'approve': {
      // שולחן בלבד: המנות שאולי נבחרו קודם לא נכנסות
      const { cart, note, rec, heldLunch } = initialState();
      const next = { ...state, ...(action.tableOnly ? { cart, note, rec, heldLunch } : {}), approved: true, approvedAt: action.at };
      return say({ ...next, upcoming: upcomingOf(next, 'confirm') }, 'השולחן שמור');
    }
    case 'simulate':
      return { ...state, simAt: action.at, upcoming: { ...state.upcoming, simAt: action.at } };
    // המטבח קיבל את הביטול: ההזמנה חוזרת לחכות, בכל מסך שבו נמצאים
    case 'unsent': {
      if (state.upcoming?.sendId !== action.id) return state;
      const next = { ...state, upcoming: { ...state.upcoming, ...UNSENT, screen: 'waiting' } };
      if (currentEntry(state).screen !== 'status') return next;
      return { ...next, ...UNSENT, stack: [...state.stack.slice(0, -1), { ...entry('waiting'), opened: currentEntry(state).opened }], transition: { kind: 'back' } };
    }
    case 'say':
      return say(state, action.text);
    case 'reset':
      return { ...initialState('home'), transition: { kind: 'fade' }, upcoming: action.keep ? state.upcoming : null };
    default:
      throw new Error(`פעולה לא מוכרת: ${action.type}`);
  }
}

export const heldLunchText = (held) =>
  `עסקיות מוגשות בימים א'-ה' עד ${HOURS.lunch.to}, ולכן ${Object.values(held.items).reduce((a, b) => a + b, 0) === 1 ? 'מנה אחת הוסרה' : `${formatDishes(Object.values(held.items).reduce((a, b) => a + b, 0))} הוסרו`} מההזמנה.`;
