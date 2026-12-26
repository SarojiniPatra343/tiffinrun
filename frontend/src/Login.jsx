
import './Login.css';

function AuthForm({ title, button, passwordType, onSubmit }) {
  const submit = e => {
    e.preventDefault();
    onSubmit(Object.fromEntries(new FormData(e.target)));
  };

  return (
    <section className="auth-section">
      <h2>{title}</h2>

      <form onSubmit={submit}>
        <input
          name="username"
          type="text"
          placeholder="Enter username"
          autoComplete="username"
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Enter password"
          autoComplete={passwordType}
          required
        />

        <button type="submit">{button}</button>
      </form>
    </section>
  );
}

export default function Login({ onLogin, onRegister }) {
  return (
    <div className="login-page">

      <div className="login-card">

        <div className="login-header">
          <h1>
            Food <span>Delivery</span>
          </h1>

          <p>Welcome! Order your favourite food.</p>
        </div>

        <AuthForm
          title="Log in"
          button="Log in"
          passwordType="current-password"
          onSubmit={onLogin}
        />

        <div className="login-divider"></div>

        <AuthForm
          title="New customer?"
          button="Create account"
          passwordType="new-password"
          onSubmit={onRegister}
        />

      </div>

    </div>
  );
}
