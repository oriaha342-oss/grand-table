// צילומי סניפים, אם יש: קובץ webp בשם המזהה של הסניף בתיקייה assets/branches. בלי קובץ הכרטיס מוצג כטקסט
const files = import.meta.glob('../assets/branches/*.webp', { eager: true, query: '?url', import: 'default' });
export const BRANCH_PHOTO_URLS = Object.values(files);
export const branchPhotoOf = (id) => files[`../assets/branches/${id}.webp`] ?? null;
