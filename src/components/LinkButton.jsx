import Pressable from './Pressable.jsx';
import './Button.css';

export default function LinkButton({ className = '', ...rest }) {
  return <Pressable className={`link ${className}`} {...rest} />;
}
