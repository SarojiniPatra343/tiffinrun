
import './Login.css';

function AuthForm({ title, button, passwordType, onSubmit, askMobile }) {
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

        {askMobile && (
          <input
            name="mobile"
            type="tel"
            inputMode="numeric"
            placeholder="Enter mobile number"
            autoComplete="tel-national"
            pattern="[6-9][0-9]{9}"
            maxLength={10}
            title="Enter a valid 10-digit mobile number"
            required
          />
        )}

        <input
          name="password"
          type="password"
          placeholder="Enter password"
          autoComplete={passwordType}
          required
        />
{askMobile && (
  <small>Your number will be shared with your delivery person.</small>
)}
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
          askMobile
        />

      </div>

    </div>
  );
}
