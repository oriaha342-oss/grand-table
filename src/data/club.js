// חברי מועדון מדומים, לפי הפרסונות מהאפיון. המספרים בדויים בכוונה ואינם של אדם אמיתי
export const MEMBERS = [
  {
    id: 'shalev',
    name: 'שליו',
    phone: '0500000001',
    orders: [
      { id: 'calm-lunch', title: 'צהריים ברגוע', branch: 'ramat-aviv', time: '14:00', guests: 1, cart: { 'bz-schnitzel': 1, 'dr-lemonade': 1 } },
      { id: 'business', title: 'פגישה טובה על עסקית', branch: 'ramat-aviv', time: '14:30', guests: 2, cart: { 'bz-salmon': 1, 'bz-entrecote': 1, 'dr-soda': 1 } },
      { id: 'landed', title: 'נחתתי, סושי', branch: 'ramat-aviv', time: '21:00', guests: 1, cart: { 'su-tuna': 1, 'su-salmon-avocado': 1, 'dr-lemonade': 1 } },
    ],
  },
  {
    id: 'iris',
    name: 'איריס',
    phone: '0500000002',
    orders: [
      { id: 'sushi-for-two', title: 'ערב סושי לשניים', branch: 'ramat-aviv', time: '18:30', guests: 2, cart: { 'su-house': 1, 'su-salmon-avocado': 1, 'dr-wine': 2 } },
      { id: 'friends', title: 'צהריים שלא ממהרים', branch: 'ramat-aviv', time: '13:30', guests: 2, cart: { 'bz-pasta': 1, 'bz-salmon': 1, 'dr-cappuccino': 2 } },
      { id: 'family', title: 'כל המשפחה סביב השולחן', branch: 'big-glilot', time: '18:00', guests: 5, cart: { 'su-house': 2, 'st-focaccia': 1, 'mn-schnitzel': 2, 'mn-seabass': 1, 'ds-chocolate': 2 } },
    ],
  },
  {
    id: 'tair',
    name: 'תאיר',
    phone: '0500000003',
    orders: [
      { id: 'after-class', title: 'קליל אחרי אימון', branch: 'big-glilot', time: '16:30', guests: 1, cart: { 'su-salmon-avocado': 1, 'su-tempura': 1, 'dr-soda': 1 } },
      { id: 'between', title: 'עסקית בין שיעורים', branch: 'big-glilot', time: '14:00', guests: 1, cart: { 'bz-chicken': 1, 'dr-lemonade': 1 } },
      { id: 'studio', title: 'ערב עם הסטודיו', branch: 'big-glilot', time: '21:00', guests: 4, cart: { 'su-house': 2, 'su-rainbow': 1, 'st-beet': 1, 'dr-wine': 4 } },
    ],
  },
];

export const PHONE_DIGITS = 10;
// כמה דקות מראש אפשר עוד להזמין להיום
export const LEAD_MINUTES = 30;

export const memberById = (id) => MEMBERS.find((m) => m.id === id);
export const memberByPhone = (digits) => MEMBERS.find((m) => m.phone === digits);
export const formatPhone = (digits) => (digits.length > 3 ? `${digits.slice(0, 3)}-${digits.slice(3)}` : digits);
