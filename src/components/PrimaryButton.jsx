import Pressable from './Pressable.jsx';
import './Button.css';

export default function PrimaryButton({ tone = 'brand', className = '', ...rest }) {
  return <Pressable className={`button button--primary button--${tone} ${className}`} {...rest} />;
}
