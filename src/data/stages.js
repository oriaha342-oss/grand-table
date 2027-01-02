import { TABLE_NUMBER } from './menu.js';

// שלבי ההכנה אחרי השליחה למטבח, במסך הסטטוס ובכרטיס ההזמנה
export const STAGES = [
  { title: 'המטבח קיבל את ההזמנה' },
  { title: 'המטבח מכין' },
  { title: 'מוכן להגשה', note: `מוכן להגשה בשולחן ${TABLE_NUMBER}` },
];
