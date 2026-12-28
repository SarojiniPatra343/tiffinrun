
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import Home from './Home.jsx';
import Login from './Login.jsx';
import { payOnline } from './pay.js';
import LocationPicker from './LocationPicker.jsx';
import './language.js';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RestaurantMenu from "./RestaurantMenu.jsx";


let auth = '';

// API function
async function api(path, body) {
  const res = await fetch('/api' + path, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(auth && { Authorization: auth })
    },
    body: body && JSON.stringify(body),
  });

  if (!res.ok) {
    const data = await res.json().catch(() => null);

    throw new Error(
      res.status === 401
        ? 'Wrong username or password'
        : data?.message || `Request failed (${res.status}).`
    );
  }

  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// Load cart safely
function getSavedCart() {
  try {
    const cart = JSON.parse(
      localStorage.getItem('tiffinrun_cart')
    );

    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

// Reusable form
function Form({ fields, label, onSubmit }) {
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        onSubmit(
          Object.fromEntries(new FormData(e.target))
        );
      }}
    >
      {fields.map(f => (
        <input
          key={f}
          name={f}
          placeholder={f}
          required
          type={f === 'password' ? 'password' : 'text'}
        />
      ))}

      <button type="submit">{label}</button>
    </form>
  );
}

// Reusable table
function Table({ rows, action }) {
  if (!rows.length) return <p>Nothing here yet.</p>;

  const cols = Object.keys(rows[0]);

  return (
    <div className="wrap">
      <table>
        <thead>
          <tr>
            {cols.map(c => (
              <th key={c}>{c.replace('_', ' ')}</th>
            ))}
            {action && <th>Action</th>}
          </tr>
        </thead>

        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {cols.map(c => (
                <td key={c}>
                  {c === 'address' ? (
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r[c])}`}
                    >
                      {r[c]}
                    </a>
                  ) : (
                    r[c]
                  )}
                </td>
              ))}

              {action && <td>{action(r)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Dashboard
function Dashboard({ role, run }) {

  const [orders, setOrders] = useState([]);
  const [extra, setExtra] = useState([]);

  // Load saved cart after login
  const [cart, setCart] = useState(getSavedCart);

  const [placing, setPlacing] = useState(false);

  const path = {
    ADMIN: '/admin/orders',
    CUSTOMER: '/customer/orders',
    DELIVERY: '/delivery/orders',
  }[role];

  // Load dashboard data
  const load = async () => {
  setOrders(await api(path));

  if (role === 'ADMIN')
    setExtra(await api('/admin/commissions'));

  if (role === 'CUSTOMER')
    setExtra(await api('/menu'));

  if (role === 'DELIVERY')
    setExtra(await api('/delivery/commissions'));
};

  useEffect(() => {
    run(load);
  }, []);

  // Save cart whenever it changes
  useEffect(() => {
    if (role === 'CUSTOMER') {
      localStorage.setItem(
        'tiffinrun_cart',
        JSON.stringify(cart)
      );
    }
  }, [cart, role]);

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

  // Calculate cart
  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalAmount = cart.reduce(
    (sum, item) =>
      sum + Number(item.price) * item.quantity,
    0
  );

  // Place complete order
  
const placeOrder = async e => {
  e.preventDefault();

  if (cart.length === 0) {
    alert('Your cart is empty. Please add food items.');
    return;
  }

  if (placing) return;

  const formData = Object.fromEntries(
    new FormData(e.currentTarget)
  );

  const address = formData.address?.trim();

  if (!address) {
    alert('Please enter your delivery location.');
    return;
  }

  const orderData = {
    address,
    payment: formData.payment,
    items: cart.map(item => ({
      id: Number(item.id),
      quantity: Number(item.quantity)
    }))
  };

  if (
    orderData.items.some(
      item =>
        !Number.isInteger(item.id) ||
        item.id <= 0 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 20
    )
  ) {
    alert('Invalid food item or quantity.');
    return;
  }

  setPlacing(true);

  try {
   
if (formData.payment === 'UPI') {

  const paymentData = {
    address,
    items: cart.map(item => ({
      id: Number(item.id),
      quantity: Number(item.quantity)
    }))
  };

  await payOnline(api, paymentData, run, load);

  localStorage.removeItem('tiffinrun_cart');
  setCart([]);

  alert('Payment completed successfully!');

  await load();

} else {

  await api('/customer/orders', orderData);

  localStorage.removeItem('tiffinrun_cart');
  setCart([]);

  alert('Your order has been placed successfully!');

  await load();
}


  } catch (error) {
    alert(error.message || 'Unable to place order.');
  } finally {
    setPlacing(false);
  }
};

  // Other dashboard actions
  const send = (url, body) =>
    run(async () => {
      await api(url, body);
      await load();
    });

  return (
    <>

      {/* CUSTOMER CHECKOUT */}
      {role === 'CUSTOMER' && (

        <section className="checkout-section">

          <h2>🛒 Your Shopping Cart</h2>

          {cart.length === 0 ? (

            <div className="empty-cart">
              <h3>Your cart is empty!</h3>

              <p>
                Please add your favourite food items
                from the menu.
              </p>
            </div>

          ) : (

            <>

              {/* CART ITEMS */}
              <div className="checkout-items">

                {cart.map(item => (

                  <div
                    className="checkout-item"
                    key={item.id}
                  >

                    <div>
                      <h3>{item.name}</h3>

                      <p>
                        ₹{item.price} × {item.quantity}
                      </p>
                    </div>

                    {/* QUANTITY */}
                    <div className="quantity-controls">

                      <button
                        type="button"
                        onClick={() => decreaseQty(item.id)}
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        type="button"
                        onClick={() => increaseQty(item.id)}
                      >
                        +
                      </button>

                    </div>

                    <strong>
                      ₹{item.price * item.quantity}
                    </strong>

                    <button
                      type="button"
                      className="remove-btn"
                      onClick={() => removeItem(item.id)}
                    >
                      Remove
                    </button>

                  </div>

                ))}

              </div>

              {/* TOTAL */}
              <div className="checkout-total">

                <h3>Total Items: {totalItems}</h3>

                <h2>
                  Total Amount: ₹{totalAmount}
                </h2>

              </div>

              {/* DELIVERY AND PAYMENT */}
              <form onSubmit={placeOrder}>

                <h3>Delivery Location</h3>

                <LocationPicker />

                <h3>Payment Method</h3>

                <select name="payment" required>
                  <option value="COD">
                    Cash on delivery
                  </option>

                  <option value="UPI">
                    UPI (Pay online)
                  </option>
                </select>

                <button
                  type="submit"
                  disabled={placing}
                >
                  {placing
                    ? 'Placing Order...'
                    : `Place Order – ₹${totalAmount}`}
                </button>

              </form>

            </>

          )}

        </section>
      )}

      {/* ORDERS */}
      <h2>Orders</h2>

      <button onClick={() => run(load)}>
        Refresh
      </button>

           <Table
        rows={orders}
        action={o =>
          role === 'CUSTOMER' && ['PLACED', 'ASSIGNED'].includes(o.status) && o.paid === 'No' ? (
            <button
              onClick={() => {
                if (window.confirm('Cancel this order?'))
                  send(`/orders/${o.id}/cancel`, {});
              }}
            >
              Cancel order
            </button>
          ) : role === 'DELIVERY' && o.status === 'ASSIGNED' ? (
            <button
              onClick={() =>
                send(`/delivery/orders/${o.id}/delivered`, {})
              }
            >
              Mark delivered
            </button>
          ) : null
        }
      />

      {/* ADMIN */}
      {role === 'ADMIN' && (
        <>

          <h2>Add delivery person</h2>

          <Form
            fields={['username', 'password']}
            label="Add"
            onSubmit={d =>
              send('/admin/riders', d)
            }
          />

          <h2>Commission per delivery</h2>

          <Table rows={extra} />

        </>
      )}

{/* DELIVERY BOY COMMISSION */}
{role === 'DELIVERY' && (
  <section className="commission-section">

    <h2>💰 My Commission</h2>

    {extra.length === 0 ? (
      <div className="empty-cart">
        <h3>No commission earned yet!</h3>
        <p>
          Complete your assigned deliveries to earn commission.
        </p>
      </div>
    ) : (
      <>
        <Table rows={extra} />

        <div className="commission-total">
          <h3>Total Commission Earned</h3>

          <h1>
            ₹
            {extra.reduce(
              (sum, item) =>
                sum + Number(item.amount || 0),
              0
            ).toFixed(2)}
          </h1>
        </div>
      </>
    )}

    <button onClick={() => run(load)}>
      Refresh Commission
    </button>

  </section>
)}


    </>
  );
}

// Main App
function App() {

  const [role, setRole] = useState(null);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState('home');

  const run = async fn => {
    setError('');

    try {
      await fn();
    } catch (e) {
      setError(e.message);
    }
  };

  // Login
  const login = d =>
    run(async () => {

      auth = 'Basic ' + btoa(
        `${d.username}:${d.password}`
      );

      const user = await api('/me');

      setRole(user.role);
      setCurrentPage('dashboard');
    });

  // Register
  
const register = d =>
  run(async () => {

    auth = '';

    await api('/register', d);

    alert('Registration successful!');

    await login(d);
  });

  // Logout
  const logout = () => {

    auth = '';

    setRole(null);
    setCurrentPage('home');
    setError('');
  };

  // Home page
  if (currentPage === 'home' && !role) {
    return (
      <Home
        onOrder={() => setCurrentPage('login')}
      />
    );
  }

  // Login page
  if (currentPage === 'login' && !role) {
    return (
      <>
        <p className="error" role="alert">
          {error}
        </p>

        <Login
          onLogin={login}
          onRegister={register}
        />
      </>
    );
  }

  // Dashboard
  return (
    <>

      <h1>Food delivery</h1>

      <p className="error" role="alert">
        {error}
      </p>

      {role && (
        <>

          <button onClick={logout}>
            Log out
          </button>

          <Dashboard
            role={role}
            run={run}
          />

        </>
      )}

    </>
  );
}

createRoot(
  document.getElementById('root')
).render(
  <BrowserRouter>
    <Routes>
      <Route path="/restaurant/:id" element={<RestaurantMenu />} />
      <Route path="*" element={<App />} />
    </Routes>
  </BrowserRouter>
);