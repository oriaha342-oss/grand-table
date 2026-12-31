import { useEffect, useState } from 'react';
import { SEND_WINDOW } from '../data/menu.js';
import { DEMO_MODE, TEST_MODE } from '../research/recorder.js';

const MINUTE = 60 * 1000;
// במבחן ובהדגמה בכיתה השליחה פתוחה תמיד, בלי תלות בשעון
const ALWAYS_OPEN = TEST_MODE || DEMO_MODE;

function boundsOf({ date, time, approvedAt, sentAt }) {
  if (sentAt) return { opens: sentAt, ends: sentAt + SEND_WINDOW.after * MINUTE };
  const [hours, minutes] = time.split(':').map(Number);
  const booked = new Date(date);
  booked.setHours(hours, minutes, 0, 0);
  return {
    opens: booked.getTime() - SEND_WINDOW.before * MINUTE,
    // מי שמאחר עוד יכול לשלוח. הזמנה לשעה שכבר עברה נשמרת מרגע האישור
    ends: Math.max(booked.getTime(), approvedAt ?? 0) + SEND_WINDOW.after * MINUTE,
  };
}

// early: עוד מוקדם, open: אפשר לשלוח, passed: מועד ההזמנה עבר. הזמנה שנשלחה נשארת שעתיים מהשליחה
export function sendWindowOf(order, now = Date.now()) {
  if (ALWAYS_OPEN && !order.sentAt) return 'open';
  const { opens, ends } = boundsOf(order);
  if (now < opens) return 'early';
  return now < ends ? 'open' : 'passed';
}

// נפתח ונסגר מעצמו כשהמסך פתוח, וגם כשחוזרים לטלפון שהיה נעול
export function useSendWindow(order) {
  const [, tick] = useState(0);
  const now = Date.now();
  const status = order && sendWindowOf(order, now);
  useEffect(() => {
    if (!order || (ALWAYS_OPEN && !order.sentAt)) return undefined;
    const update = () => tick((n) => n + 1);
    const { opens, ends } = boundsOf(order);
    const next = [opens, ends].find((t) => t > Date.now());
    const timer = next && setTimeout(update, Math.min(next - Date.now(), MINUTE));
    document.addEventListener('visibilitychange', update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', update);
    };
  });
  return status;
}
