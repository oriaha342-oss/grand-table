import { Info } from 'lucide-react';
import LinkButton from './LinkButton.jsx';
import './InfoBanner.css';

export default function InfoBanner({ id, children, action, onAction }) {
  return (
    <div className="banner" id={id}>
      <Info size={20} strokeWidth={1.75} aria-hidden="true" />
      <p className="banner__text">{children}</p>
      {action && <LinkButton onClick={onAction}>{action}</LinkButton>}
    </div>
  );
}
