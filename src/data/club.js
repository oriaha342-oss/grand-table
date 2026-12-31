// חבר מועדון מדומה, לפי הפרסונה שליו מהאפיון. אין כאן פרטים של אדם אמיתי
export const MEMBER = {
  name: 'שליו',
  note: 'חבר מועדון · פרופיל מדומה',
  orders: [
    { id: 'usual', title: 'הרגיל שלך', branch: 'ramat-aviv', time: '14:00', guests: 1, cart: { 'bz-schnitzel': 1, 'dr-lemonade': 1 } },
    { id: 'evening', title: 'ערב סושי לשניים', branch: 'ramat-aviv', time: '18:30', guests: 2, cart: { 'su-house': 1, 'su-salmon-avocado': 1, 'dr-wine': 2 } },
  ],
};
// כמה דקות מראש אפשר עוד להזמין להיום
export const LEAD_MINUTES = 30;
