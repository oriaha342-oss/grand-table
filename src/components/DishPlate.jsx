import { Briefcase, CakeSlice, Fish, GlassWater, Salad, UtensilsCrossed } from 'lucide-react';
import './DishPlate.css';

const ICONS = { sushi: Fish, business: Briefcase, starters: Salad, mains: UtensilsCrossed, desserts: CakeSlice, drinks: GlassWater };

export default function DishPlate({ dish, small = false }) {
  const Icon = ICONS[dish.category];
  const [from, to] = dish.plate;
  return (
    <span className={`plate ${small ? 'plate--small' : ''}`} style={{ '--from': from, '--to': to }} aria-hidden="true">
      <span className="plate__icon"><Icon size={20} strokeWidth={1.75} /></span>
    </span>
  );
}
