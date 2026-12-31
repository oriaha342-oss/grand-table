// צילומי מנות אמיתיים, אם יש: קובץ webp בשם המזהה של המנה בתיקייה assets/dishes. בלי קובץ המנה מוצגת כטקסט
const files = import.meta.glob('../assets/dishes/*.webp', { eager: true, query: '?url', import: 'default' });
export const photoOf = (id) => files[`../assets/dishes/${id}.webp`] ?? null;
