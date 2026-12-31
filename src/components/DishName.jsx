// שם המנה, ולידו סימן חריף למנות שתפריט המקום מתאר כספייסי. קורא מסך שומע "חריף"
export default function DishName({ dish }) {
  return (
    <>
      {dish.name}
      {dish.tags.includes('spicy') && <>{' '}<span role="img" aria-label="חריף">🌶️</span></>}
    </>
  );
}
