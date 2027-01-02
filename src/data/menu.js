// המנות, התיאורים המקוצרים והמחירים לפי אתר המקום, grandcafe.co.il, כפי שנקראו ב-31.12.2026.
// המחיר במסעדה הוא הקובע. המשבצות, מספר ההזמנה והזמנים מדומים.

export const BRAND = ['גרנד קפה', 'טורקיז'];
export const DISCLAIMER = 'פרוטוטייפ אקדמי · ההזמנה אינה אמיתית';
export const TABLE_NUMBER = 12;
// בלי מספר דקות: הזמן תלוי במנות ובעומס. "כאן", כי הטלפון מתעדכן רק כשהאתר פתוח ואין התראה
export const KITCHEN = { timing: 'הזמן תלוי במנות ובעומס במטבח. נעדכן כאן כשהאוכל מוכן.', graceMinutes: 30, stageMs: 8000, answerMs: 12000 };

// פיקדון על שולחן בלי אוכל. המועד האחרון לביטול בלי חיוב הוא הנחה שלנו, ובעל המקום צריך לאשר אותה
export const DEPOSIT = { perGuest: 50, cancelMinutes: 120 };

// דקות סביב שעת ההזמנה שבהן אפשר לשלוח למטבח
export const SEND_WINDOW = { before: 60, after: 120 };

export const HOURS = {
  open: '12:30',
  close: '22:00',
  stepMinutes: 30,
  // לפי אתר המקום: עסקיות בימים א' עד ה', 12:15 עד 16:00. בסוף השבוע המטבח נפתח ב-13:00
  lunch: { from: '12:15', to: '16:00', days: [0, 1, 2, 3, 4] },
  weekend: { open: '13:00', days: [5, 6] },
  groups: { lunch: 'צהריים · עסקיות', noon: "צהריים · עסקיות בימים א'-ה'", later: 'אחר הצהריים וערב' },
};
// הנוסח מאתר המקום, מילה במילה
export const ALLERGENS = 'לידיעתכם, כל המוצרים שלנו עלולים להכיל אלרגנים מסוגים שונים.';
export const NOTE_MAX = 140;
// כמה מנות לסועד אפשר להזמין מראש, בלי לספור שתייה. את השאר מזמינים בשולחן
export const DISHES_PER_GUEST = 4;
export const GUESTS = { min: 1, max: 8, initial: 2 };
export const DAYS_AHEAD = 7;

// משבצות מלאות לפי יום מההווה: 0 הוא היום, 1 הוא מחר. קבוע, כדי שכל המשתתפים יראו אותו מסך
export const BRANCHES = [
  {
    id: 'ramat-aviv',
    name: 'רמת אביב',
    location: 'קניון רמת אביב',
    full: [
      ['13:00', '13:30', '19:30', '20:00'],
      ['12:30', '19:00', '20:00', '20:30'],
      ['13:30', '14:00', '20:00'],
      ['13:00', '19:30'],
      ['12:30', '13:00', '20:30'],
      ['14:00', '19:00', '19:30'],
      ['13:00', '20:00', '20:30'],
    ],
  },
  {
    id: 'big-glilot',
    name: 'ביג גלילות',
    location: 'ביג פאשן, גלילות',
    full: [
      ['12:30', '18:30', '19:00'],
      ['13:30', '19:30', '20:00'],
      ['13:00', '19:00', '20:30'],
      ['19:00', '20:00'],
      ['13:00', '18:30'],
      ['12:30', '20:00'],
      ['13:30', '19:00', '19:30'],
    ],
  },
];

export const CATEGORIES = [
  { id: 'sushi', name: 'סושי', icon: 'sushi', recommended: true },
  { id: 'business', name: 'עסקיות', icon: 'business', lunchOnly: true, lineNote: 'את הראשונה בוחרים בשולחן', note: 'העסקית כוללת מנה ראשונה, שבוחרים בשולחן. עד 16:00.' },
  { id: 'starters', name: 'ראשונות', icon: 'starters' },
  { id: 'mains', name: 'עיקריות', icon: 'mains' },
  { id: 'desserts', name: 'קינוחים', icon: 'desserts' },
  { id: 'drinks', name: 'שתייה', icon: 'drinks' },
];

export const DISHES = [
  { id: 'su-grand', name: 'גרנד רול', desc: 'סלמון אפוי, זוקיני בטמפורה ובצל ירוק במעטפת בטטה סגולה', price: 86, category: 'sushi', tags: ['house'] },
  { id: 'su-maki-salmon', name: 'מאקי סלמון', desc: 'סלמון ואבוקדו, עטוף באצה, 8 יחידות', price: 42, category: 'sushi', tags: [] },
  { id: 'su-spicy-salmon', name: 'ספייסי סלמון', desc: 'סלמון חריף, מלפפון, אבוקדו ובצל ירוק, 8 יחידות', price: 68, category: 'sushi', tags: ['spicy'] },
  { id: 'su-spicy-tuna', name: 'ספייסי טונה', desc: 'טונה חריפה, מלפפון, אבוקדו ובצל ירוק, 8 יחידות', price: 74, category: 'sushi', tags: ['spicy'] },
  { id: 'su-vegan', name: 'ויגאן רול', desc: 'טופו, אבוקדו, מלפפון, גזר וקמפיו, עם רוטב טריאקי', price: 64, category: 'sushi', tags: [] },
  { id: 'su-ninja', name: 'נינג׳ה רול', desc: 'שרימפס בטמפורה, ספייסי יוזו ואבוקדו במעטפת שרימפס, סלמון וקוויאר', price: 88, category: 'sushi', tags: ['spicy'] },

  { id: 'bz-burger', name: 'עסקית המבורגר 250 גרם', desc: 'בשר בקר טרי, מוגש עם צ׳יפס. כולל ראשונה לבחירה בשולחן', price: 98, category: 'business', tags: [] },
  { id: 'bz-bolognese', name: 'עסקית ספגטי בולונז', desc: 'רוטב עגבניות ופרמז׳ן. כולל ראשונה לבחירה בשולחן', price: 110, category: 'business', tags: [] },
  { id: 'bz-schnitzel', name: 'עסקית שניצל עוף קינג סייז', desc: 'מוגש עם צ׳יפס. כולל ראשונה לבחירה בשולחן', price: 115, category: 'business', tags: [] },
  { id: 'bz-chicken', name: 'עסקית סטייק פרגית', desc: 'תפוח אדמה דרוס, בצל ועגבנייה צלויים. כולל ראשונה לבחירה בשולחן', price: 124, category: 'business', tags: [] },
  { id: 'bz-salmon', name: 'עסקית פילה סלמון בטריאקי', desc: 'מוגש עם פירה. כולל ראשונה לבחירה בשולחן', price: 142, category: 'business', tags: [] },

  { id: 'st-soup', name: 'מרק יומי', desc: 'המרק של היום', price: 45, category: 'starters', tags: [] },
  { id: 'st-cigars', name: 'סיגרים מרוקאים', desc: 'טחינה ופלפל צ׳ומה', price: 56, category: 'starters', tags: [] },
  { id: 'st-liver', name: 'כבד קצוץ קלאסי', desc: 'קורנישונים ולחם קסטן קלוי', price: 58, category: 'starters', tags: [] },
  { id: 'st-calamari', name: 'טבעות קלמרי מטוגן', desc: 'בליווי איולי לימוני', price: 72, category: 'starters', tags: [] },
  { id: 'st-carpaccio', name: 'קרפצ׳יו פילה בקר', desc: 'ארוגולה ופרמז׳ן', price: 82, category: 'starters', tags: [] },

  { id: 'mn-caesar', name: 'סלט קיסר', desc: 'עלי חסה, קרוטונים, פרמז׳ן ורוטב קיסר', price: 74, category: 'mains', tags: [] },
  { id: 'mn-burger', name: 'המבורגר 250 גרם', desc: 'בשר בקר טרי, חסה, עגבנייה, בצל ומלפפון חמוץ. מוגש עם צ׳יפס', price: 98, category: 'mains', business: 'bz-burger', tags: [] },
  { id: 'mn-gnocchi', name: 'ניוקי פטריות ופרמז׳ן', desc: 'ציר פטריות שיטאקי, חמאה ויין לבן', price: 110, category: 'mains', tags: [] },
  { id: 'mn-schnitzel', name: 'שניצל עוף קינג סייז', desc: 'מוגש עם צ׳יפס', price: 115, category: 'mains', business: 'bz-schnitzel', tags: [] },
  { id: 'mn-seabass', name: 'לברק שלם בתנור', desc: 'מוגש עם ברוקולי ואורז ירוק', price: 148, category: 'mains', tags: [] },
  { id: 'mn-steak', name: 'סטייק אנטריקוט של פרה שמנה', desc: '300 גרם, מוגש עם צ׳יפס ועגבנייה צלויה', price: 230, category: 'mains', tags: [] },

  { id: 'ds-affogato', name: 'אפוגטו', desc: 'כדור גלידת וניל, אספרסו ועוגיית ביסקוטי', price: 34, category: 'desserts', tags: [] },
  { id: 'ds-carrot', name: 'עוגת גזר', desc: 'קרם גבינת שמנת, קרמבל אגוזי מלך וקרם אנגלז', price: 52, category: 'desserts', tags: [] },
  { id: 'ds-basque', name: 'באסקית קרמבל קפה', desc: 'עוגת גבינה קלאסית, קרם אנגלז וניל וגלידת קפה', price: 56, category: 'desserts', tags: [] },
  { id: 'ds-smores', name: 'סמורס שוקולד', desc: 'גנאש שוקולד חלב אפוי, קרמבל קקאו ומרנג שרוף', price: 56, category: 'desserts', tags: [] },

  { id: 'dr-espresso', name: 'אספרסו כפול', desc: '', price: 16, category: 'drinks', tags: [] },
  { id: 'dr-cappuccino', name: 'הפוך גדול', desc: '', price: 24, category: 'drinks', tags: [] },
  { id: 'dr-tea', name: 'תה בריאות', desc: '', price: 24, category: 'drinks', tags: [] },
  { id: 'dr-matcha', name: 'מאצ׳ה', desc: 'תה ירוק יפני מסורתי, קר או חם', price: 28, category: 'drinks', tags: [] },
  { id: 'dr-prosecco', name: 'כוס פרוסקו', desc: 'פרוסקו מיונטו אקסטרה ברוט', price: 37, category: 'drinks', tags: [] },
  { id: 'dr-pinot', name: 'כוס יין לבן', desc: 'פינו גרי, ירדן', price: 55, category: 'drinks', tags: [] },
];

export const RECOMMENDATIONS = {
  withBusiness: { title: 'משלים את העסקית', dishId: 'su-maki-salmon' },
  standard: { title: 'ההמלצה שלנו לשולחן', dishId: 'su-grand' },
};
