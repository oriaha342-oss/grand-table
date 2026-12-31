// צילומי סושי מהמקום, באישור בעל המקום לפי בעל הפרויקט. אווירה בלבד: הם לא מתארים רול מסוים בתפריט
import category from '../assets/sushi/category.webp';
import backdrop from '../assets/sushi/backdrop.webp';

export const CATEGORY_PHOTOS = { sushi: category };
export const BRANCH_BACKDROP = backdrop;

// טעינה מוקדמת במסך שלפני, כדי שהתמונה תחכה למשתמש ולא להפך
export const preload = (urls) => urls.forEach((src) => (new Image().src = src));
