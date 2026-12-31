// חברי מועדון מדומים, לפי הפרסונות מהאפיון. המספרים בדויים בכוונה ואינם של אדם אמיתי
export const MEMBERS = [
  {
    id: 'shalev',
    name: 'שליו',
    phone: '0500000001',
    orders: [
      { id: 'calm-lunch', title: 'צהריים ברגוע', branch: 'ramat-aviv', time: '14:00', guests: 1, cart: { 'bz-schnitzel': 1, 'dr-cappuccino': 1 } },
      { id: 'business', title: 'פגישה טובה על עסקית', branch: 'ramat-aviv', time: '14:30', guests: 2, cart: { 'bz-chicken': 1, 'bz-salmon': 1, 'dr-espresso': 2 } },
      { id: 'landed', title: 'נחתתי, סושי', branch: 'ramat-aviv', time: '21:00', guests: 1, cart: { 'su-spicy-tuna': 1, 'su-maki-salmon': 1, 'dr-matcha': 1 } },
    ],
  },
  {
    id: 'iris',
    name: 'איריס',
    phone: '0500000002',
    orders: [
      { id: 'sushi-for-two', title: 'ערב סושי לשניים', branch: 'ramat-aviv', time: '18:30', guests: 2, cart: { 'su-grand': 1, 'su-spicy-salmon': 1, 'dr-pinot': 2 } },
      { id: 'friends', title: 'צהריים שלא ממהרים', branch: 'ramat-aviv', time: '13:30', guests: 2, cart: { 'bz-bolognese': 1, 'bz-salmon': 1, 'dr-cappuccino': 2 } },
      { id: 'family', title: 'כל המשפחה סביב השולחן', branch: 'big-glilot', time: '18:00', guests: 5, cart: { 'su-grand': 2, 'st-calamari': 1, 'mn-schnitzel': 2, 'mn-seabass': 1, 'ds-smores': 2 } },
    ],
  },
  {
    id: 'tair',
    name: 'תאיר',
    phone: '0500000003',
    orders: [
      { id: 'after-class', title: 'קליל אחרי אימון', branch: 'big-glilot', time: '16:30', guests: 1, cart: { 'su-vegan': 1, 'su-maki-salmon': 1, 'dr-tea': 1 } },
      { id: 'between', title: 'עסקית בין שיעורים', branch: 'big-glilot', time: '14:00', guests: 1, cart: { 'bz-chicken': 1, 'dr-matcha': 1 } },
      { id: 'studio', title: 'ערב עם הסטודיו', branch: 'big-glilot', time: '21:00', guests: 4, cart: { 'su-grand': 2, 'su-ninja': 1, 'st-cigars': 1, 'dr-prosecco': 4 } },
    ],
  },
];

export const PHONE_DIGITS = 10;
// כמה דקות מראש אפשר עוד להזמין להיום
export const LEAD_MINUTES = 30;

export const memberById = (id) => MEMBERS.find((m) => m.id === id);
// הסניף ומספר הסועדים שחוזרים הכי הרבה בהזמנות של החבר
const mostCommon = (values) => values.reduce((best, v) => (values.filter((x) => x === v).length > values.filter((x) => x === best).length ? v : best));
export const usualOf = ({ orders }) => ({ branch: mostCommon(orders.map((o) => o.branch)), guests: mostCommon(orders.map((o) => o.guests)) });
export const memberByPhone = (digits) => MEMBERS.find((m) => m.phone === digits);
export const formatPhone = (digits) => (digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits);
