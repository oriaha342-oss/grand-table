import { CircleCheck, Info } from 'lucide-react';
import LinkButton from './LinkButton.jsx';
import './InfoBanner.css';

export default function InfoBanner({ id, tone = 'info', children, action, onAction }) {
  const Icon = tone === 'good' ? CircleCheck : Info;
  return (
    <div className={`banner banner--${tone}`} id={id}>
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
      <p className="banner__text">{children}</p>
      {action && <LinkButton onClick={onAction}>{action}</LinkButton>}
    </div>
  );
}
