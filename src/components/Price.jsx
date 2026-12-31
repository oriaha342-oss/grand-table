import { formatPrice } from '../state/selectors.js';

export default function Price({ value, plus = false, className = '' }) {
  return <bdi dir="ltr" className={`num ${className}`}>{plus ? '+' : ''}{formatPrice(value)}</bdi>;
}
