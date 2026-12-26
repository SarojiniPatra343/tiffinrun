import { useRef } from 'react';

const categories = [
  ['Biryani', '🍛', /biryani/i],
  ['North Indian', '🫓', /paneer|dal|roti|naan|chapati|paratha/i],
  ['Chinese', '🥡', /noodles|manchurian|fried rice|chilli|momos|spring roll/i],
  ['Burgers', '🍔', /burger/i],
  ['Cakes', '🍰', /cake|brownie/i],
  ['Dessert', '🍨', /brownie|jamun|rasgulla|rasmalai|kheer|halwa|chhena/i],
  ['Salad', '🥗', /salad/i],
  ['Dosa', '🥞', /dosa|uttapam/i],
  ['Khichdi', '🍲', /khichdi/i],
  ['Chole Bhature', '🥘', /chole/i],
  ['Pasta', '🍝', /pasta/i],
  ['Ice Cream', '🍦', /ice cream/i],
];

export default function Categories({ onPick }) {
  const row = useRef(null);
  const move = direction => row.current.scrollBy({ left: direction * 360, behavior: 'smooth' });
  const choose = pattern => {
    onPick(pattern);
    document.getElementById('menu').scrollIntoView({ behavior: 'smooth' });
  };

  return <section>
    <div className="cat-head">
      <h2>What would you like to eat?</h2>
      <button onClick={() => move(-1)} aria-label="Scroll left">←</button>
      <button onClick={() => move(1)} aria-label="Scroll right">→</button>
    </div>
    <div className="cat-row" ref={row}>
      {categories.map(([name, icon, pattern]) =>
        <button className="cat" key={name} onClick={() => choose(pattern)}>
          <span className="plate">
            <span aria-hidden="true">{icon}</span>
            <img src={`/categories/${name.toLowerCase().replaceAll(' ', '-')}.png`} alt=""
              onError={e => e.target.style.display = 'none'} />
          </span>
          {name}
        </button>)}
    </div>
    <button onClick={() => choose(null)}>Show all food</button>
  </section>;
}