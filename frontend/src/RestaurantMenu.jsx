import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { restaurants } from "./menuData";
import "./RestaurantMenu.css";

export default function RestaurantMenu() {
  const { id } = useParams();
  return <Menu key={id} restaurant={restaurants[id]} />;
}

function Menu({ restaurant }) {
  // Same cart as Home.jsx
  const [cart, setCart] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("tiffinrun_cart"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("tiffinrun_cart", JSON.stringify(cart));
  }, [cart]);

  if (!restaurant) {
    return (
      <main className="menu">
        <p>Restaurant not found. <Link to="/">Back to restaurants</Link></p>
      </main>
    );
  }

  const quantityOf = (item) =>
    cart.find((c) => c.id === `r-${item.id}`)?.quantity || 0;

  const change = (item, by) => {
    const id = `r-${item.id}`;
    setCart((prev) => {
      if (!prev.some((c) => c.id === id)) {
        return [...prev, { id, name: item.name, price: item.price, quantity: 1 }];
      }
      return prev
        .map((c) => (c.id === id ? { ...c, quantity: c.quantity + by } : c))
        .filter((c) => c.quantity > 0);
    });
  };

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  return (
    <main className="menu">
      <Link to="/">Back to restaurants</Link>
      <h1>{restaurant.name}</h1>

      {restaurant.items.map((item) => (
        <div className="menu-item" key={item.id}>
          <div>
            <h3>{item.name}</h3>
            <p>₹{item.price}</p>
          </div>

          {quantityOf(item) > 0 ? (
            <div className="qty">
              <button onClick={() => change(item, -1)} aria-label={`Remove one ${item.name}`}>−</button>
              <span>{quantityOf(item)}</span>
              <button onClick={() => change(item, 1)} aria-label={`Add one ${item.name}`}>+</button>
            </div>
          ) : (
            <button onClick={() => change(item, 1)}>Order</button>
          )}
        </div>
      ))}

      {total > 0 && (
        <div className="order-bar">
          <strong>Cart total: ₹{total}</strong>
          <Link to="/">View cart on home page</Link>
        </div>
      )}
    </main>
  );
}