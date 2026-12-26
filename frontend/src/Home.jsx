import { useNavigate } from "react-router-dom";
import { useEffect, useState } from 'react';
import './home.css';
import Categories from './Categories.jsx';
import Restaurants from './Restaurants.jsx';

const iconList = [
  [/cola|sprite|thums|fanta|limca|soda/i, '🥤'],
  [/coffee|chai/i, '☕'],
  [/lassi|shake|buttermilk/i, '🥛'],
  [/juice/i, '🧃'],
  [/water/i, '💧'],
  [/ice cream/i, '🍨'],
  [/brownie/i, '🍫'],
  [/rasgulla|rasmalai|jamun|kheer|halwa|chhena/i, '🍮'],
  [/pizza/i, '🍕'],
  [/burger/i, '🍔'],
  [/sandwich/i, '🥪'],
  [/fries/i, '🍟'],
  [/noodles|pasta/i, '🍜'],
  [/momos/i, '🥟'],
  [/roll/i, '🌯'],
  [/fish/i, '🐟'],
  [/chicken|mutton/i, '🍗'],
  [/egg/i, '🍳'],
  [/biryani|rice|pulao|pongal|poha/i, '🍚'],
  [/dosa|uttapam|paratha|naan|roti|chapati|bhature/i, '🫓'],
  [/samosa|pakoda|vada|tikki|puri/i, '🥙'],
];

const getIcon = name =>
  iconList.find(([pattern]) => pattern.test(name))?.[1] ?? '🍲';

const getSavedCart = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem('tiffinrun_cart')
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export default function Home({ onOrder }) {

  const [dishes, setDishes] = useState([]);
  const [search, setSearch] = useState('');
  const [pick, setPick] = useState(null);
  const [limit, setLimit] = useState(12);

  // Load previously saved cart
  const [cart, setCart] = useState(getSavedCart);

  const [toast, setToast] = useState('');
  const navigate = useNavigate();

  // Save cart whenever it changes
  useEffect(() => {
    localStorage.setItem(
      'tiffinrun_cart',
      JSON.stringify(cart)
    );
  }, [cart]);

  // Fetch menu from backend
  useEffect(() => {
    fetch('/api/menu')
      .then(res => res.ok ? res.json() : [])
      .then(data => {
        setDishes(Array.isArray(data) ? data : []);
      })
      .catch(() => setDishes([]));
  }, []);

  // Reset pagination when filtering
  useEffect(() => {
    setLimit(12);
  }, [search, pick]);

  // Filter menu
  const shown = dishes.filter(dish =>
    dish.name.toLowerCase().includes(search.toLowerCase()) &&
    (!pick || pick.test(dish.name))
  );

  // Add food to cart
  const addToCart = dish => {

    const id = String(
      dish._id || dish.id || dish.name
    );

    setCart(prev => {

      const existing = prev.find(
        item => item.id === id
      );

      if (existing) {
        return prev.map(item =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity + 1
              }
            : item
        );
      }

      return [
        ...prev,
        {
          id,
          name: dish.name,
          price: Number(dish.price) || 0,
          quantity: 1
        }
      ];
    });

    setToast(`${dish.name} added to cart successfully!`);

    setTimeout(() => {
      setToast('');
    }, 2500);
  };

  // Increase quantity
  const increaseQty = id => {
    setCart(prev =>
      prev.map(item =>
        item.id === id
          ? {
              ...item,
              quantity: item.quantity + 1
            }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQty = id => {
    setCart(prev =>
      prev
        .map(item =>
          item.id === id
            ? {
                ...item,
                quantity: item.quantity - 1
              }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  // Remove item
  const removeItem = id => {
    setCart(prev =>
      prev.filter(item => item.id !== id)
    );
  };

  // Cart calculations
  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  // Login / Checkout
  const handleOrder = () => {

    // Save latest cart before navigation
    localStorage.setItem(
      'tiffinrun_cart',
      JSON.stringify(cart)
    );

    if (onOrder) {
      onOrder(cart);
    }
  };

  // Checkout only if cart contains items
  const handleCheckout = () => {

    if (cart.length === 0) {
      setToast('Please add food items to your cart first!');

      setTimeout(() => {
        setToast('');
      }, 2500);

      return;
    }

    handleOrder();
  };

  const openRestaurant = restaurant => {
  const slug = restaurant.name.toLowerCase().replaceAll(' ', '-');
  navigate(`/restaurant/${slug}`);
};

  return (
    <div className="home">

      {/* SUCCESS POPUP */}
      {toast && (
        <div className="toast-message">
          <span>✓</span>
          {toast}
        </div>
      )}

      {/* NAVBAR */}
      <nav>
        <strong>Tiffin<span>Run</span></strong>

        <a href="#menu">Menu</a>

        <a href="#cart">
          🛒 Cart ({cartCount})
        </a>

        <button
          className="link"
          onClick={handleOrder}
        >
          Log in
        </button>
      </nav>

      {/* HERO */}
      <header>
        <div>
          <h1>Hot food, carried to your door</h1>

          <p>
            Pick a dish, tell us where you are,
            and a delivery partner brings it over.
          </p>

          <button onClick={handleOrder}>
            Order now
          </button>

          <a href="#menu">See menu</a>
        </div>

        <div className="art">
          <div className="rider">
            <span aria-hidden="true">🛵</span>

            <img
              src="/rider.png"
              alt="Delivery partner"
              onError={e => e.target.remove()}
            />
          </div>

          {['🍛', '🍲', '🥤'].map((icon, i) => (
            <span
              key={icon}
              className={`float f${i}`}
              aria-hidden="true"
            >
              {icon}
            </span>
          ))}
        </div>
      </header>

      {/* CATEGORIES */}
      <Categories
        onPick={pattern => {
          setPick(pattern);

          document.getElementById('menu')?.scrollIntoView({
            behavior: 'smooth'
          });
        }}
      />

      {/* MENU */}
      <section id="menu">

        <h2>On the menu</h2>

        <input
          placeholder="Search food or drinks"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <div className="dish-grid">

          {shown.slice(0, limit).map(dish => (

            <div
              className="dish-card"
              key={dish._id || dish.id || dish.name}
            >

              <div className="dish-icon">
                {getIcon(dish.name)}
              </div>

              <h3>{dish.name}</h3>

              <p>₹{Number(dish.price) || 0}</p>

              <button onClick={() => addToCart(dish)}>
                🛒 Add to Cart
              </button>

            </div>

          ))}

        </div>

        {shown.length === 0 && (
          <p>No dishes found.</p>
        )}

        {shown.length > limit && (
          <button onClick={() => setLimit(limit + 12)}>
            Show more
          </button>
        )}

        {pick && (
          <button onClick={() => setPick(null)}>
            Show All Dishes
          </button>
        )}

      </section>

      {/* CART */}
      <section id="cart" className="cart-section">

        <h2>🛒 Your Shopping Cart ({cartCount})</h2>

        {cart.length === 0 ? (

          <div className="empty-cart">
            <h3>🛍️ Your cart is empty!</h3>

            <p>
              Add your favourite food items to get started.
            </p>

            <a href="#menu">Explore Menu</a>
          </div>

        ) : (

          <>

            <div className="cart-items">

              {cart.map(item => (

                <div className="cart-item" key={item.id}>

                  <div>
                    <h3>{item.name}</h3>
                    <p>
                      ₹{item.price} × {item.quantity}
                    </p>
                  </div>

                  <div className="quantity-controls">

                    <button
                      onClick={() => decreaseQty(item.id)}
                    >
                      −
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      onClick={() => increaseQty(item.id)}
                    >
                      +
                    </button>

                  </div>

                  <strong>
                    ₹{item.price * item.quantity}
                  </strong>

                  <button
                    className="remove-btn"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>

                </div>

              ))}

            </div>

            <div className="cart-total">

              <h3>Total Items: {cartCount}</h3>

              <h2>Total Amount: ₹{cartTotal}</h2>

              <button onClick={handleCheckout}>
                Proceed to Checkout
              </button>

            </div>

          </>

        )}

      </section>

      {/* RESTAURANTS */}
      <Restaurants onOrder={openRestaurant} />

      {/* FOOTER */}
      <footer className="site-footer">

        <div className="site-footer-grid">

          <div>
            <h2>Tiffin<span>Run</span></h2>
            <p>Hot food, carried to your door.</p>
          </div>

          <div>
            <h3>Company</h3>
            <p>About us</p>
            <p>Careers</p>
            <p>Our team</p>
          </div>

          <div>
            <h3>Support</h3>
            <p>Help centre</p>
            <p>Partner with us</p>
            <p>Ride with us</p>
          </div>

          <div>
            <h3>Available in</h3>
            <p>Bhubaneswar</p>
            <p>Cuttack</p>
            <p>Puri</p>
          </div>

        </div>

        <p className="site-footer-copy">
          © 2026 TiffinRun
        </p>

      </footer>

    </div>
  );
}
