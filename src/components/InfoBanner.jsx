import { Info } from 'lucide-react';
import LinkButton from './LinkButton.jsx';
import './InfoBanner.css';

export default function InfoBanner({ children, action, onAction }) {
  return (
    <div className="banner" role="status">
      <Info size={20} strokeWidth={1.75} aria-hidden="true" />
      <p className="banner__text">{children}</p>
      {action && <LinkButton onClick={onAction}>{action}</LinkButton>}
    </div>
  );
}
