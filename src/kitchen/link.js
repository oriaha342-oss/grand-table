// הקשר עם השירות שמעביר הזמנות מהטלפון למסך המטבח. נטען רק כששולחים או כשפותחים את מסך המטבח
import { initializeApp } from 'firebase/app';
import { collection, connectFirestoreEmulator, doc, getFirestore, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc, Timestamp, updateDoc, where } from 'firebase/firestore';
import { CONFIG, EMULATOR, ROOM } from './config.js';
import { readOrder } from './order.js';

const db = getFirestore(initializeApp(CONFIG));
if (EMULATOR) connectFirestoreEmulator(db, EMULATOR.host, EMULATOR.port);

const orders = collection(db, 'rooms', ROOM, 'orders');
const HOURS_BACK = 12;
const MAX_ORDERS = 200;

// שולח את ההזמנה ועוקב אחריה. onChange נקרא רק כשהשירות אישר שההזמנה אצלו.
// fresh: נשלחה עכשיו. אחרי רענון קודם בודקים אם היא כבר שם, כדי לא לשלוח פעמיים
export function follow(id, order, fresh, onChange, onFail) {
  const ref = doc(orders, id);
  let placed = false;
  const place = () => {
    if (placed) return;
    placed = true;
    setDoc(ref, { ...order, sentAt: serverTimestamp(), stage: -1, cancelled: false }).catch(onFail);
  };
  if (fresh) place();
  return onSnapshot(ref, { includeMetadataChanges: true }, (snapshot) => {
    if (!snapshot.exists()) return snapshot.metadata.fromCache ? undefined : place();
    if (snapshot.metadata.hasPendingWrites) return undefined;
    const { stage, cancelled } = snapshot.data();
    return onChange({ stage, cancelled });
  }, onFail);
}

// נדחה אם המטבח כבר התחיל להכין
export const cancelOrder = (id) => updateDoc(doc(orders, id), { cancelled: true });
export const setStage = (id, stage) => updateDoc(doc(orders, id), { stage });

export function watchKitchen(onOrders, onFail) {
  const since = Timestamp.fromMillis(Date.now() - HOURS_BACK * 60 * 60 * 1000);
  const recent = query(orders, where('sentAt', '>', since), orderBy('sentAt', 'desc'), limit(MAX_ORDERS));
  return onSnapshot(recent, { includeMetadataChanges: true }, (snapshot) => {
    const list = snapshot.docs.map((d) => readOrder(d.id, d.data(), d.metadata.hasPendingWrites)).filter(Boolean).reverse();
    onOrders(list, !snapshot.metadata.fromCache);
  }, onFail);
}
