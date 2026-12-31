import { useSyncExternalStore } from 'react';

// חלון נמוך מאוד, למשל בהגדלה של 400%: סרגל קבוע היה תופס את רוב המסך
const query = window.matchMedia('(max-height: 400px)');
const subscribe = (update) => {
  query.addEventListener('change', update);
  return () => query.removeEventListener('change', update);
};
export const useLowScreen = () => useSyncExternalStore(subscribe, () => query.matches);
