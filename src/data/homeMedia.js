// הצילום והלוגו באישור בעל המקום, לפי בעל הפרויקט. הצילום חתוך כך ששלט של מותג אחר נשאר בחוץ.
// תמונת הרקע והלוגו של מסך הפתיחה. כשהקבצים חסרים, מוצג המסך הטורקיז
const files = import.meta.glob('../assets/home/*.webp', { eager: true, query: '?url', import: 'default' });
export const HOME_PHOTO = files['../assets/home/photo.webp'] ?? null;
export const HOME_LOGO = files['../assets/home/logo.webp'] ?? null;
