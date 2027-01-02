// צילומי קטגוריות מהמקום, באישור בעל המקום לפי בעל הפרויקט. אווירה בלבד: מגש עם הרבה רולים, כדי שלא ייראה כמו רול מסוים בתפריט
import drinks from '../assets/menu/drinks.webp';
import sushi from '../assets/menu/sushi.webp';
import backdrop from '../assets/sushi/backdrop.webp';

export const CATEGORY_PHOTOS = { sushi, drinks };
export const BRANCH_BACKDROP = backdrop;

// טעינה מוקדמת במסך שלפני, כדי שהתמונה תחכה למשתמש ולא להפך
export const preload = (urls) => urls.forEach((src) => (new Image().src = src));
