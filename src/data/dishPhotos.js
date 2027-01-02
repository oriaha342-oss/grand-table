// צילומי מנות מאתר המקום, באישור בעל המקום לפי בעל הפרויקט: קובץ webp בשם המזהה של המנה בתיקייה assets/dishes.
// רק צילום שתואם לתיאור המנה בתפריט. צילום לא מדויק גרוע מחוסר צילום, ובלי קובץ המנה מוצגת כטקסט
const files = import.meta.glob('../assets/dishes/*.webp', { eager: true, query: '?url', import: 'default' });
const SAME_DISH = { 'bz-burger': 'mn-burger' }; // בעסקית מוגש אותו המבורגר
export const photoOf = (id) => files[`../assets/dishes/${SAME_DISH[id] ?? id}.webp`] ?? null;
