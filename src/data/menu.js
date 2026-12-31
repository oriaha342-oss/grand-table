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
  { id: 'su-house', name: 'רול הבית', desc: 'סלמון צרוב, טמפורה שרימפס, אבוקדו ורוטב טריאקי', price: 58, category: 'sushi', plate: ['#FBC4A4', '#E58A5F'], tags: ['house'] },
  { id: 'su-salmon-avocado', name: 'רול סלמון אבוקדו', desc: 'סלמון טרי, אבוקדו ומלפפון, 8 יחידות', price: 42, category: 'sushi', plate: ['#F6A58A', '#E0704F'], tags: [] },
  { id: 'su-tuna', name: 'רול טונה חריפה', desc: 'טונה, בצל ירוק ומיונז חריף, 8 יחידות', price: 54, category: 'sushi', plate: ['#F2A0A0', '#CF5F66'], tags: [] },
  { id: 'su-tempura', name: 'רול בטטה טמפורה', desc: 'בטטה פריכה, אבוקדו ושומשום קלוי. צמחוני', price: 44, category: 'sushi', plate: ['#FBD29B', '#E79A4B'], tags: ['veg'] },
  { id: 'su-yellowtail', name: 'רול ילוטייל', desc: 'ילוטייל, צ׳ילי ירוק, כוסברה וליים', price: 62, category: 'sushi', plate: ['#F9DCC8', '#E3A98B'], tags: [] },
  { id: 'su-rainbow', name: 'רול ריינבו', desc: 'סלמון, טונה ואבוקדו מעל רול סרטן', price: 68, category: 'sushi', plate: ['#F6A58A', '#7FA35B'], tags: [] },

  { id: 'bz-schnitzel', name: 'עסקית שניצל עוף', desc: 'שניצל פריך עם פירה וסלט ירוק. כולל ראשונה קטנה', price: 72, category: 'business', plate: ['#F3CF8E', '#D79B45'], tags: [] },
  { id: 'bz-pasta', name: 'עסקית פסטה פטריות', desc: 'פפרדלה, פטריות יער ופרמזן. כולל ראשונה קטנה', price: 74, category: 'business', plate: ['#EBD9BC', '#BC9A6B'], tags: ['veg'] },
  { id: 'bz-salmon', name: 'עסקית סלמון בתנור', desc: 'סלמון עם ירקות שורש וקרם לימון. כולל ראשונה קטנה', price: 89, category: 'business', plate: ['#F7B79F', '#D9805F'], tags: [] },
  { id: 'bz-chicken', name: 'עסקית פרגית על הגריל', desc: 'פרגית, אורז לבן וטחינה. כולל ראשונה קטנה', price: 78, category: 'business', plate: ['#EDBE8A', '#B9763D'], tags: [] },
  { id: 'bz-entrecote', name: 'עסקית מינוט סטייק', desc: 'מינוט סטייק, צ׳יפס ורוטב פלפלת. כולל ראשונה קטנה', price: 98, category: 'business', plate: ['#D9A08C', '#8E4B3C'], tags: [] },

  { id: 'st-soup', name: 'מרק היום', desc: 'מוגש עם לחם מחמצת וחמאה', price: 38, category: 'starters', plate: ['#F8CF93', '#E08E3C'], tags: ['veg'] },
  { id: 'st-focaccia', name: 'פוקצ׳ה מהתנור', desc: 'שמן זית, מלח גס ומטבלים', price: 39, category: 'starters', plate: ['#F1DCB4', '#CDA15F'], tags: ['veg'] },
  { id: 'st-beet', name: 'סלק וגבינת עזים', desc: 'סלק צלוי, אגוזי מלך ורוקט', price: 46, category: 'starters', plate: ['#D88BA4', '#93385A'], tags: ['veg'] },
  { id: 'st-calamari', name: 'קלמרי פריך', desc: 'קלמרי מטוגן עם איולי לימון', price: 54, category: 'starters', plate: ['#F6E3BD', '#DDB36A'], tags: [] },
  { id: 'st-carpaccio', name: 'קרפצ׳יו בקר', desc: 'בקר פרוס דק, פרמזן ושמן זית', price: 56, category: 'starters', plate: ['#E79C96', '#B04A4A'], tags: [] },

  { id: 'mn-schnitzel', name: 'שניצל עוף', desc: 'שניצל בציפוי פנקו עם צ׳יפס או פירה', price: 74, category: 'mains', plate: ['#F3CF8E', '#D79B45'], tags: [] },
  { id: 'mn-gnocchi', name: 'ניוקי ערמונים', desc: 'ניוקי ביתי, קרם ערמונים ומרווה', price: 78, category: 'mains', plate: ['#EBD3B0', '#B88A57'], tags: ['veg'] },
  { id: 'mn-burger', name: 'המבורגר בראסרי', desc: 'קציצת בקר, צ׳דר ובצל מקורמל בלחמניית בריוש', price: 82, category: 'mains', plate: ['#DDAA78', '#93592F'], tags: [] },
  { id: 'mn-salad', name: 'סלט ניסואז', desc: 'טונה צרובה, תפוחי אדמה, שעועית ירוקה וביצה', price: 76, category: 'mains', plate: ['#BFD8A5', '#7FA35B'], tags: [] },
  { id: 'mn-seabass', name: 'פילה לברק', desc: 'לברק על הפלנצ׳ה, ירקות ירוקים וחמאת לימון', price: 112, category: 'mains', plate: ['#E6E2CF', '#A9B58A'], tags: [] },
  { id: 'mn-steak', name: 'סטייק אנטריקוט', desc: 'אנטריקוט 300 גרם עם תפוחי אדמה צלויים', price: 124, category: 'mains', plate: ['#CF9280', '#7E3B30'], tags: [] },

  { id: 'ds-chocolate', name: 'פונדנט שוקולד', desc: 'עוגת שוקולד חמה עם גלידת וניל', price: 48, category: 'desserts', plate: ['#B98A72', '#5F3826'], tags: ['veg'] },
  { id: 'ds-brulee', name: 'קרם ברולה', desc: 'קרם וניל עם קרמל שרוף', price: 44, category: 'desserts', plate: ['#FBE3A8', '#DCA548'], tags: ['veg'] },
  { id: 'ds-cheesecake', name: 'עוגת גבינה', desc: 'עוגת גבינה אפויה עם פירות יער', price: 46, category: 'desserts', plate: ['#F5E7D3', '#C97A8E'], tags: ['veg'] },
  { id: 'ds-pavlova', name: 'פבלובה', desc: 'מרנג, קרם מסקרפונה ופירות העונה', price: 52, category: 'desserts', plate: ['#FBEDEE', '#E3A3B0'], tags: ['veg'] },

  { id: 'dr-espresso', name: 'אספרסו כפול', desc: 'תערובת הבית', price: 14, category: 'drinks', plate: ['#B79A84', '#5A3B29'], tags: ['veg'] },
  { id: 'dr-cappuccino', name: 'קפוצ׳ינו', desc: 'אפשר גם עם חלב שיבולת שועל', price: 18, category: 'drinks', plate: ['#E8D2B8', '#A87B54'], tags: ['veg'] },
  { id: 'dr-lemonade', name: 'לימונדה עם נענע', desc: 'לימון סחוט, נענע וקרח', price: 19, category: 'drinks', plate: ['#EDF0A9', '#B9C458'], tags: ['veg'] },
  { id: 'dr-soda', name: 'מים מוגזים', desc: 'בקבוק 750 מ״ל', price: 24, category: 'drinks', plate: ['#D8EDF1', '#8FBFCA'], tags: ['veg'] },
  { id: 'dr-wine', name: 'כוס יין לבן', desc: 'לבן יבש, מוגש קר', price: 38, category: 'drinks', plate: ['#F6EFC4', '#D3BF6A'], tags: ['veg'] },
];

export const RECOMMENDATIONS = {
  withBusiness: { title: 'משלים את העסקית', dishId: 'su-salmon-avocado' },
  standard: { title: 'הכי מוזמן אצלנו', dishId: 'su-house' },
};
