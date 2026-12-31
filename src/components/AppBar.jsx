import { ChevronRight } from 'lucide-react';
import Pressable from './Pressable.jsx';
import './AppBar.css';

export default function AppBar({ title, onBack }) {
  return (
    <header className="appbar">
      <span className="appbar__side">
        {onBack && (
          <Pressable className="appbar__back" aria-label="חזרה" onClick={onBack}>
            <ChevronRight size={24} strokeWidth={1.75} aria-hidden="true" />
          </Pressable>
        )}
      </span>
      <h1 className="appbar__title" tabIndex={-1} data-heading>{title}</h1>
      <span className="appbar__side" />
    </header>
  );
}
