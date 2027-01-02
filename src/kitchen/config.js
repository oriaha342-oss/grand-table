// פרטי החיבור לשירות שמעביר את ההזמנות. הם מזהים את הפרויקט ואינם סיסמה, ומה שמותר לעשות נקבע ב-firestore.rules
const FIREBASE = {
  apiKey: 'AIzaSyAzlbIQOYRKi7p2T_oa0JjG26tqtsTX5ss',
  authDomain: 'grand-table-a16e8.firebaseapp.com',
  projectId: 'grand-table-a16e8',
  appId: '1:636283573579:web:8c135ce04de9d5f70dc4ce',
};

// off: בלי חיבור, השלבים מתקדמים לבד. emulator: בדיקות מקומיות
const MODE = import.meta.env.VITE_KITCHEN;
export const EMULATOR = MODE === 'emulator' ? { host: '127.0.0.1', port: 8080 } : null;
export const CONFIG = EMULATOR ? { projectId: 'demo-gt', apiKey: 'demo', appId: 'demo' } : FIREBASE;
export const KITCHEN_ON = MODE !== 'off' && CONFIG !== null;

const params = new URLSearchParams(window.location.search);
export const KITCHEN_SCREEN = params.get('kitchen') === '1';
// חדר נפרד, כדי שבדיקות לא יופיעו במסך המטבח הרגיל
const asked = params.get('room') ?? '';
export const ROOM = /^[a-z0-9-]{1,30}$/.test(asked) ? asked : 'main';
