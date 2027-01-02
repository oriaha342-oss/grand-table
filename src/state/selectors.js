import { LEAD_MINUTES } from '../data/club.js';
import { BRANCHES, CATEGORIES, DAYS_AHEAD, DEPOSIT, DISHES, DISHES_PER_GUEST, HOURS, KITCHEN, RECOMMENDATIONS } from '../data/menu.js';

// כאן ולא מ-recorder, כי הקובץ הזה נטען גם בבדיקות בלי דפדפן
const params = new URLSearchParams(globalThis.location?.search ?? '');
const TEST_MODE = params.get('test') === '1';
const DEMO_MODE = params.get('demo') === '1';
const DISH_BY_ID = Object.fromEntries(DISHES.map((d) => [d.id, d]));
const DAY_NAMES = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const MONTHS = ['בינואר', 'בפברואר', 'במרץ', 'באפריל', 'במאי', 'ביוני', 'ביולי', 'באוגוסט', 'בספטמבר', 'באוקטובר', 'בנובמבר', 'בדצמבר'];
const number = new Intl.NumberFormat('he-IL');

export const dishById = (id) => DISH_BY_ID[id];
export const branchById = (id) => BRANCHES.find((b) => b.id === id);
export const formatPrice = (value) => `₪${number.format(value)}`;

const toMinutes = (t) => t.split(':').reduce((h, m) => Number(h) * 60 + Number(m));
const toTime = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export const TIMES = (() => {
  const out = [];
  for (let t = toMinutes(HOURS.open); t <= toMinutes(HOURS.close); t += HOURS.stepMinutes) out.push(toTime(t));
  return out;
})();

export const isNoon = (time) => Boolean(time) && time <= HOURS.lunch.to;
// עסקיות תלויות גם ביום. בלי תאריך עוד אי אפשר להבטיח אותן
export const isLunchDay = (day) => day !== null && HOURS.lunch.days.includes(DAYS[day].weekday);
export const isLunch = (day, time) => isLunchDay(day) && isNoon(time) && time >= HOURS.lunch.from;
const isWeekend = (day) => day !== null && HOURS.weekend.days.includes(DAYS[day].weekday);
export const timesOf = (day) => TIMES.filter((t) => !isWeekend(day) || t >= HOURS.weekend.open);
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);
export const isFull = (branchId, day, time) => Boolean(branchById(branchId)?.full[day ?? 0]?.includes(time));
// שעה שכבר עברה היום. במבחן השעון לא משפיע, כדי שכל המשתתפים יראו אותו מסך
export function isPast(day, time, now = new Date()) {
  if (TEST_MODE || day === null) return false;
  const passed = (t) => new Date(DAYS[day].date).setHours(0, toMinutes(t), 0, 0) < now.getTime();
  // בהדגמה בכיתה תמיד אפשר להזמין להיום: אחרי השעה האחרונה כולן נפתחות שוב
  return passed(time) && !(DEMO_MODE && passed(HOURS.close));
}
export const isTaken = (branchId, day, time) => !timesOf(day).includes(time) || isFull(branchId, day, time) || isPast(day, time);

const loadedAt = new Date();
export const DAYS = Array.from({ length: DAYS_AHEAD }, (_, i) => {
  const d = new Date(loadedAt.getFullYear(), loadedAt.getMonth(), loadedAt.getDate() + i);
  const weekday = DAY_NAMES[d.getDay()];
  const label = i === 0 ? 'היום' : i === 1 ? 'מחר' : weekday;
  const full = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  const short = `${d.getDate()}.${d.getMonth() + 1}`;
  // spoken כולל את הטקסט שכתוב על הצ'יפ, כדי שפקודה קולית תמצא אותו
  return { index: i, weekday: d.getDay(), date: d.toDateString(), label, short, spoken: `${label} ${short}, ${full}`, long: i < 2 ? `${label}, ${full}` : `יום ${weekday}, ${full}`.replace('יום שבת', 'שבת') };
});

// עד מתי מחכים לאורחים לפני שמחייבים על האוכל. מי ששולח באיחור מקבל את אותו זמן מרגע השליחה, ולא שעה שכבר עברה
export function arriveBy({ date, day, time }, now = new Date()) {
  const late = (date ?? DAYS[day].date) === now.toDateString() ? Math.ceil((now.getHours() * 60 + now.getMinutes()) / 5) * 5 : 0;
  const until = toTime((Math.max(toMinutes(time), late) + KITCHEN.graceMinutes) % (24 * 60));
  const booked = date ? DAYS.find((d) => d.date === date) : DAYS[day];
  // בהדגמה שולחים גם הזמנה ליום אחר, ושעה לבדה נשמעת כמו היום
  if (!booked || booked.date === now.toDateString()) return until;
  return `${booked.index === 1 || booked.weekday === 6 ? booked.label : `יום ${booked.label}`} ב-${until}`;
}

// עד מתי מבטלים שולחן בלי חיוב. מי שהזמין ברגע האחרון יכול לבטל עד שעת ההזמנה
export function cancelBy({ date, day, time, approvedAt }, now = new Date(approvedAt ?? Date.now())) {
  const free = toMinutes(time) - DEPOSIT.cancelMinutes;
  const today = (date ?? DAYS[day].date) === now.toDateString();
  return today && now.getHours() * 60 + now.getMinutes() >= free ? time : toTime(free);
}
export const depositOf = ({ guests }) => guests * DEPOSIT.perGuest;
export const depositTerms = (order) => `עכשיו לא משלמים כלום. השתנו התוכניות? מבטלים בחינם עד ${cancelBy(order)} באותו יום. נחייב ${formatPrice(depositOf(order))}, ${formatPrice(DEPOSIT.perGuest)} לסועד, רק אם לא ביטלתם ולא הגעתם.`;
// הזמנה שאושרה בלי מנות היא שולחן בלבד
export const isTableOnly = (order) => cartCount(order.cart) === 0;
// הביטול כבר מחויב: עבר המועד האחרון
export function cancelCosts(order, now = new Date()) {
  const limit = new Date(order.date ?? DAYS[order.day].date);
  limit.setHours(0, toMinutes(cancelBy(order)), 0, 0);
  return now > limit;
}

export const formatGuests = (n) => (n === 1 ? 'סועד אחד' : `${n} סועדים`);
export const formatDishes = (n) => (n === 1 ? 'מנה אחת' : `${n} מנות`);

// העסקית שמקבילה לעיקרית, כשהיא זמינה ובאותו מחיר
export function sameAsBusiness(dish, day, time) {
  const twin = dish.business && isLunch(day, time) ? dishById(dish.business) : null;
  return twin?.price === dish.price ? twin : null;
}

export const cartLines = (cart) => DISHES.filter((d) => cart[d.id]).map((dish) => ({ dish, qty: cart[dish.id] }));
export const cartCount = (cart) => Object.values(cart).reduce((a, b) => a + b, 0);
// הזמנה גדולה מדי למספר הסועדים: null כשהיא סבירה
export function overLimit({ cart, guests }) {
  const limit = guests * DISHES_PER_GUEST;
  const dishes = cartLines(cart).reduce((n, { dish, qty }) => n + (dish.category === 'drinks' ? 0 : qty), 0);
  return dishes > limit ? { dishes, limit } : null;
}
export const cartTotal = (cart) => cartLines(cart).reduce((sum, { dish, qty }) => sum + dish.price * qty, 0);
export const hasCategory = (cart, category) => Object.keys(cart).some((id) => DISH_BY_ID[id].category === category);

export const visibleCategories = (day, time) => CATEGORIES.filter((c) => !c.lunchOnly || isLunch(day, time));
export const dishesOf = (category) => DISHES.filter((d) => d.category === category);
// ההזדמנות הקרובה להזמנה שמורה: היום אם עוד יש זמן ומקום, אחרת היום הפנוי הבא
export function nextDayFor({ branch, time, cart }, now = new Date()) {
  const business = hasCategory(cart, 'business');
  const late = now.getHours() * 60 + now.getMinutes() + LEAD_MINUTES > toMinutes(time);
  return DAYS.find((d) => !(d.index === 0 && late) && !isTaken(branch, d.index, time) && (!business || isLunch(d.index, time)))?.index ?? null;
}

// מה חסר כדי להמשיך, כטקסט לכפתור המושבת. null כשהכול נבחר
export function missingForTable(s) {
  if (s.day === null && !s.time) return 'בחרו תאריך ושעה';
  if (s.day === null) return 'בחרו תאריך';
  return s.time ? null : 'בחרו שעה';
}
export const isTableReady = (s) => Boolean(s.branch) && s.day !== null && Boolean(s.time) && s.guests >= 1;

// כרטיס שהרול שלו כבר נוסף נשאר מכווץ, למרות שיש עכשיו סושי בסל
export function recommendationOf(state) {
  const { cart, rec } = state;
  if (rec.decision === 'added') return { title: rec.title, dish: dishById(rec.dishId), decision: 'added' };
  if (cartCount(cart) === 0 || hasCategory(cart, 'sushi')) return null;
  const r = hasCategory(cart, 'business') ? RECOMMENDATIONS.withBusiness : RECOMMENDATIONS.standard;
  return { title: r.title, dish: dishById(r.dishId), decision: rec.decision };
}
