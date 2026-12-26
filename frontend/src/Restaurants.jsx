import { useRef } from 'react';

// name | cuisine | area | price for two | rating | km | discount %
const data = `Spice Courtyard|North Indian • Chinese|Patia|400|4.2|3.1|15
Handi House|Biryani • Mughlai|Saheed Nagar|500|4.4|2.4|20
Wok Lantern|Chinese • Asian|Bapuji Nagar|350|4.1|4.0|10
Dosa Junction|South Indian|Jayadev Vihar|200|4.3|1.8|10
Tandoor Tales|North Indian|Chandrasekharpur|600|4.0|5.6|15
Coastal Plate|Seafood • Odia|Nayapalli|700|4.5|3.9|20
Pizza Orbit|Pizza • Pasta|KIIT Road|450|4.1|6.2|25
Burger Barn|Burgers • Fries|Infocity|300|3.9|5.1|10
Green Bowl|Salads • Healthy|Acharya Vihar|350|4.2|2.9|15
Mithai Mahal|Sweets • Desserts|Unit 4|200|4.6|3.3|10
Scoop Studio|Ice Cream|Sahid Nagar|250|4.4|2.2|15
Chai Adda|Snacks • Beverages|Vani Vihar|150|4.0|1.5|10
Momo Street|Momos • Tibetan|Patia|200|4.1|3.7|20
Thali Ghar|Odia • Thali|Old Town|300|4.5|4.8|10
Royal Dastarkhan|Mughlai • Kebabs|Master Canteen|800|4.3|4.4|20
Paratha Point|North Indian|Rasulgarh|250|4.0|2.0|15
Cake Cottage|Bakery • Cakes|Khandagiri|400|4.2|7.3|10
Noodle Nest|Chinese|Laxmisagar|300|3.9|2.7|15
Khichdi Kitchen|Home Food|Mancheswar|200|4.1|3.0|10
Family Feast|Multi Cuisine|Palasuni|650|4.3|1.2|20`.split('\n').map(line => line.split('|'));

const icons = ['🍛', '🍗', '🥡', '🥞', '🫓', '🐟', '🍕', '🍔', '🥗', '🍮'];

export default function Restaurants({ onOrder }) {
  const row = useRef(null);
  const move = direction => row.current.scrollBy({ left: direction * 320, behavior: 'smooth' });

  return <section>
    <div className="res-head">
      <h2>Restaurants near you</h2>
      <button onClick={() => move(-1)} aria-label="Previous">←</button>
      <button onClick={() => move(1)} aria-label="Next">→</button>
    </div>
    <div className="res-row" ref={row}>
      {data.map(([name, cuisine, area, price, rating, km, off], i) =>
        <article className="res-card" key={name}>
          <div className="res-photo">
            <span aria-hidden="true">{icons[i % icons.length]}</span>
            <img src={`/restaurants/r${i + 1}.jpg`} alt="" onError={e => e.target.style.display = 'none'} />
            <h3>{name}<small>★ {rating}</small></h3>
          </div>
          <div className="res-info">
            <p><span>{cuisine}</span><span>₹{price} for two</span></p>
            <p><span>{area}</span><span>{km} km</span></p>
            <div className="res-offer">{off}% off (sample offer)</div>
            <button onClick={() => onOrder({ name })}>Order now</button>
          </div>
        </article>)}
    </div>
  </section>;
}