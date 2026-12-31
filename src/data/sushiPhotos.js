// צילומי סושי מהמקום, באישור בעל המקום לפי בעל הפרויקט. אווירה בלבד: הם לא מתארים רול מסוים בתפריט
import category from '../assets/sushi/category.webp';
import ramatAviv from '../assets/sushi/ramat-aviv.webp';
import bigGlilot from '../assets/sushi/big-glilot.webp';

export const CATEGORY_PHOTOS = { sushi: category };
export const BRANCH_PHOTOS = { 'ramat-aviv': ramatAviv, 'big-glilot': bigGlilot };

// טעינה מוקדמת במסך שלפני, כדי שהתמונה תחכה למשתמש ולא להפך
export const preload = (urls) => Object.values(urls).forEach((src) => (new Image().src = src));
