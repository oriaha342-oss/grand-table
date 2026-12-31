import Pressable from './Pressable.jsx';
import './Button.css';

export default function SecondaryButton({ compact = false, className = '', ...rest }) {
  return <Pressable className={`button button--secondary ${compact ? 'button--compact' : ''} ${className}`} {...rest} />;
}
