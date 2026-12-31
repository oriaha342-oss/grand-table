// כל הנתונים מדומים. שמות המנות כלליים ואינם מתפריט העסק.

export const BRAND = ['גרנד קפה', 'טורקיז'];
export const DISCLAIMER = 'פרוטוטייפ אקדמי · נתונים מדומים';
export const ORDER_NUMBER = 'GT-2481';
export const TABLE_NUMBER = 12;
export const KITCHEN = { estimate: 'כ-12 דקות', timing: 'ההכנה לוקחת כ-12 דקות. שלחו כשאתם במרחק הזה מהשולחן.', stageMs: 8000 };

export const HOURS = {
  open: '12:00',
  close: '22:00',
  stepMinutes: 30,
  lunch: { from: '12:00', to: '15:30' },
  groups: { lunch: 'צהריים · עסקיות', later: 'אחר הצהריים וערב' },
};
export const GUESTS = { min: 1, max: 8, initial: 2 };
export const DAYS_AHEAD = 7;

// משבצות מלאות לפי יום מההווה: 0 הוא היום, 1 הוא מחר. קבוע, כדי שכל המשתתפים יראו אותו מסך
export const BRANCHES = [
  {
    id: 'ramat-aviv',
    name: 'רמת אביב',
    location: 'קניון רמת אביב',
    badge: 'סושי בר',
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
    location: 'ביג גלילות',
    badge: 'סושי בר',
    full: [
      ['12:30', '18:30', '19:00'],
      ['13:30', '19:30', '20:00'],
      ['12:00', '13:00', '19:00', '20:30'],
      ['19:00', '20:00'],
      ['13:00', '18:30'],
      ['12:30', '20:00'],
      ['13:30', '19:00', '19:30'],
    ],
  },
];

export const CATEGORIES = [
  { id: 'sushi', name: 'סושי', icon: 'sushi', recommended: true },
  { id: 'business', name: 'עסקיות', icon: 'business', lunchOnly: true, note: 'כל עסקית כוללת ראשונה קטנה. עד 15:30.' },
  { id: 'starters', name: 'ראשונות', icon: 'starters' },
  { id: 'mains', name: 'עיקריות', icon: 'mains' },
  { id: 'desserts', name: 'קינוחים', icon: 'desserts' },
  { id: 'drinks', name: 'שתייה', icon: 'drinks' },
];

export const DISHES = [
  { id: 'su-house', name: 'רול הבית', desc: 'סלמון צרוב, טמפורה שרימפס, אבוקדו ורוטב טריאקי', price: 58, category: 'sushi', tags: ['house'] },
  { id: 'su-salmon-avocado', name: 'רול סלמון אבוקדו', desc: 'סלמון טרי, אבוקדו ומלפפון, 8 יחידות', price: 42, category: 'sushi', tags: [] },
  { id: 'su-tuna', name: 'רול טונה חריפה', desc: 'טונה, בצל ירוק ומיונז חריף, 8 יחידות', price: 54, category: 'sushi', tags: [] },
  { id: 'su-tempura', name: 'רול בטטה טמפורה', desc: 'בטטה פריכה, אבוקדו ושומשום קלוי. צמחוני', price: 44, category: 'sushi', tags: ['veg'] },
  { id: 'su-yellowtail', name: 'רול ילוטייל', desc: 'ילוטייל, צ׳ילי ירוק, כוסברה וליים', price: 62, category: 'sushi', tags: [] },
  { id: 'su-rainbow', name: 'רול ריינבו', desc: 'סלמון, טונה ואבוקדו מעל רול סרטן', price: 68, category: 'sushi', tags: [] },

  { id: 'bz-schnitzel', name: 'עסקית שניצל עוף', desc: 'שניצל פריך עם פירה וסלט ירוק. כולל ראשונה קטנה', price: 72, category: 'business', tags: [] },
  { id: 'bz-pasta', name: 'עסקית פסטה פטריות', desc: 'פפרדלה, פטריות יער ופרמזן. כולל ראשונה קטנה', price: 74, category: 'business', tags: ['veg'] },
  { id: 'bz-salmon', name: 'עסקית סלמון בתנור', desc: 'סלמון עם ירקות שורש וקרם לימון. כולל ראשונה קטנה', price: 89, category: 'business', tags: [] },
  { id: 'bz-chicken', name: 'עסקית פרגית על הגריל', desc: 'פרגית, אורז לבן וטחינה. כולל ראשונה קטנה', price: 78, category: 'business', tags: [] },
  { id: 'bz-entrecote', name: 'עסקית מינוט סטייק', desc: 'מינוט סטייק, צ׳יפס ורוטב פלפלת. כולל ראשונה קטנה', price: 98, category: 'business', tags: [] },

  { id: 'st-soup', name: 'מרק היום', desc: 'מוגש עם לחם מחמצת וחמאה', price: 38, category: 'starters', tags: ['veg'] },
  { id: 'st-focaccia', name: 'פוקצ׳ה מהתנור', desc: 'שמן זית, מלח גס ומטבלים', price: 39, category: 'starters', tags: ['veg'] },
  { id: 'st-beet', name: 'סלק וגבינת עזים', desc: 'סלק צלוי, אגוזי מלך ורוקט', price: 46, category: 'starters', tags: ['veg'] },
  { id: 'st-calamari', name: 'קלמרי פריך', desc: 'קלמרי מטוגן עם איולי לימון', price: 54, category: 'starters', tags: [] },
  { id: 'st-carpaccio', name: 'קרפצ׳יו בקר', desc: 'בקר פרוס דק, פרמזן ושמן זית', price: 56, category: 'starters', tags: [] },

  { id: 'mn-schnitzel', name: 'שניצל עוף', desc: 'שניצל בציפוי פנקו עם צ׳יפס או פירה', price: 74, category: 'mains', tags: [] },
  { id: 'mn-gnocchi', name: 'ניוקי ערמונים', desc: 'ניוקי ביתי, קרם ערמונים ומרווה', price: 78, category: 'mains', tags: ['veg'] },
  { id: 'mn-burger', name: 'המבורגר בראסרי', desc: 'קציצת בקר, צ׳דר ובצל מקורמל בלחמניית בריוש', price: 82, category: 'mains', tags: [] },
  { id: 'mn-salad', name: 'סלט ניסואז', desc: 'טונה צרובה, תפוחי אדמה, שעועית ירוקה וביצה', price: 76, category: 'mains', tags: [] },
  { id: 'mn-seabass', name: 'פילה לברק', desc: 'לברק על הפלנצ׳ה, ירקות ירוקים וחמאת לימון', price: 112, category: 'mains', tags: [] },
  { id: 'mn-steak', name: 'סטייק אנטריקוט', desc: 'אנטריקוט 300 גרם עם תפוחי אדמה צלויים', price: 124, category: 'mains', tags: [] },

  { id: 'ds-chocolate', name: 'פונדנט שוקולד', desc: 'עוגת שוקולד חמה עם גלידת וניל', price: 48, category: 'desserts', tags: ['veg'] },
  { id: 'ds-brulee', name: 'קרם ברולה', desc: 'קרם וניל עם קרמל שרוף', price: 44, category: 'desserts', tags: ['veg'] },
  { id: 'ds-cheesecake', name: 'עוגת גבינה', desc: 'עוגת גבינה אפויה עם פירות יער', price: 46, category: 'desserts', tags: ['veg'] },
  { id: 'ds-pavlova', name: 'פבלובה', desc: 'מרנג, קרם מסקרפונה ופירות העונה', price: 52, category: 'desserts', tags: ['veg'] },

  { id: 'dr-espresso', name: 'אספרסו כפול', desc: 'תערובת הבית', price: 14, category: 'drinks', tags: ['veg'] },
  { id: 'dr-cappuccino', name: 'קפוצ׳ינו', desc: 'אפשר גם עם חלב שיבולת שועל', price: 18, category: 'drinks', tags: ['veg'] },
  { id: 'dr-lemonade', name: 'לימונדה עם נענע', desc: 'לימון סחוט, נענע וקרח', price: 19, category: 'drinks', tags: ['veg'] },
  { id: 'dr-soda', name: 'מים מוגזים', desc: 'בקבוק 750 מ״ל', price: 24, category: 'drinks', tags: ['veg'] },
  { id: 'dr-wine', name: 'כוס יין לבן', desc: 'לבן יבש, מוגש קר', price: 38, category: 'drinks', tags: ['veg'] },
];

export const RECOMMENDATIONS = {
  withBusiness: { title: 'משלים את העסקית', dishId: 'su-salmon-avocado' },
  standard: { title: 'הכי מוזמן אצלנו', dishId: 'su-house' },
};
