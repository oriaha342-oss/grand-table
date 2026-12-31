import { useEffect, useRef } from 'react';
import PrimaryButton from '../components/PrimaryButton.jsx';
import { BRAND, DISCLAIMER } from '../data/menu.js';
import { TEST_MODE } from '../research/recorder.js';
import { useApp } from '../state/AppContext.jsx';
import './screens.css';

const HOLD_MS = 2000;

export default function Home() {
  const { nav } = useApp();
  const timer = useRef(null);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);
  const hold = () => {
    cancel();
    timer.current = setTimeout(() => nav.push('results'), HOLD_MS);
  };
  const longPress = TEST_MODE ? { onPointerDown: hold, onPointerUp: cancel, onPointerLeave: cancel, onPointerCancel: cancel, onContextMenu: (e) => e.preventDefault() } : {};
  return (
    <div className="home on-dark">
      <h1 className="home__brand" tabIndex={-1} data-heading {...longPress}>{BRAND.map((line) => <span key={line}>{line}</span>)}</h1>
      <p className="home__tagline">שמרו שולחן, בחרו מראש, והמטבח מתחיל כשתגידו.</p>
      <PrimaryButton tone="light" onClick={() => nav.push('branch')}>בואו נתחיל</PrimaryButton>
      <p className="home__fine">{DISCLAIMER}</p>
    </div>
  );
}
