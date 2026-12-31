import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { currentEntry, initialState, reducer } from './reducer.js';
import { forgetOrder, rememberOrder, restoredState } from './savedOrder.js';
import { recorder, RESULTS_REQUESTED } from '../research/recorder.js';

const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

// אחרי אישור ההזמנה אין חזרה לסיכום
const LOCKED = new Set(['confirm', 'waiting', 'status']);
// גם עדכון של הזמנה שמורה נסגר רק בשמירה
const isLocked = ({ screen, edit }) => LOCKED.has(screen) || (screen === 'summary' && edit);

function firstState() {
  if (RESULTS_REQUESTED) return initialState('results');
  const restored = restoredState();
  if (!restored) return initialState();
  recorder.resume();
  return restored;
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, firstState);
  const stateRef = useRef(state);
  stateRef.current = state;

  // מיקום בהיסטוריית הדפדפן, כדי שמחוות החזרה של הטלפון תתנהג כמו החץ
  const base = useRef(null);
  const silentReturn = useRef(false);
  const popping = useRef(false);

  useEffect(() => {
    if (base.current === null) {
      base.current = window.history.state?.index ?? 0;
      window.history.replaceState({ index: base.current }, '');
    }
    const onPop = (event) => {
      popping.current = false;
      const index = event.state?.index ?? 0;
      const { stack } = stateRef.current;
      const here = base.current + stack.length - 1;
      const silent = silentReturn.current;
      silentReturn.current = false;
      if (index === here) return;
      if (index > here) return window.history.go(here - index);
      const { screen } = currentEntry(stateRef.current);
      if (isLocked(currentEntry(stateRef.current))) return window.history.go(here - index);
      if (stack.length === 1) {
        base.current = index;
        return;
      }
      if (!silent && screen !== 'results') recorder.back();
      if (index < base.current) base.current = index;
      dispatch({ type: 'pop', depth: index - base.current + 1, instant: event.hasUAVisualTransition });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const push = useCallback((screen, edit = false, focus = null) => {
    if (popping.current) return;
    window.history.pushState({ index: base.current + stateRef.current.stack.length }, '');
    dispatch({ type: 'push', screen, edit, focus });
  }, []);

  const replace = useCallback((screen, options = {}) => dispatch({ type: 'replace', screen, ...options }), []);

  const pop = useCallback((silent) => {
    if (popping.current) return;
    popping.current = true;
    silentReturn.current = silent;
    window.history.back();
  }, []);
  const back = useCallback(() => pop(false), [pop]);
  // חזרה למסך שממנו הגיעו לעריכה, אחרי שמירה. לא נספרת כלחיצה על חזרה
  const finishEdit = useCallback(() => pop(true), [pop]);

  const restart = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('results');
    base.current = window.history.state?.index ?? 0;
    window.history.replaceState({ index: base.current }, '', url);
    recorder.reset();
    forgetOrder();
    dispatch({ type: 'reset' });
  }, []);

  // סיום או ביטול של הזמנה. נתוני המבחן נשארים
  const home = useCallback((text) => {
    base.current = window.history.state?.index ?? 0;
    recorder.finish();
    forgetOrder();
    dispatch({ type: 'reset' });
    if (text) dispatch({ type: 'say', text });
  }, []);

  const previous = useRef(null);
  useEffect(() => {
    recorder.observe(previous.current, state);
    rememberOrder(currentEntry(state).screen, state);
    previous.current = state;
  }, [state]);

  const value = useMemo(
    () => ({ state, dispatch, nav: { push, replace, back, finishEdit, restart, home } }),
    [state, push, replace, back, finishEdit, restart, home],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
