import { useState } from "react";
import { Link } from "react-router-dom";

const demoCredentials = {
  email: "demo@trellis.com",
  password: "password123"
};

const emptyForm = {
  email: "",
  password: ""
};

function LoginForm({ onLogin, isLoading }) {
  const [formData, setFormData] = useState(emptyForm);
  const [errorMessage, setErrorMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((current) => ({
      ...current,
      [name]: value
    }));
  }

  function fillDemoAccount() {
    setErrorMessage("");
    setFormData(demoCredentials);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");

    if (!formData.email.trim() || !formData.password.trim()) {
      setErrorMessage("Please enter both email and password.");
      return;
    }

    try {
      await onLogin({
        email: formData.email.trim(),
        password: formData.password
      });
      setFormData(emptyForm);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "Login failed.");
    }
  }

  return (
    <section className="login-card">
      <div className="login-card__header">
        <div>
          <p className="eyebrow eyebrow--dark">Access</p>
          <h2>Welcome back to Trellis</h2>
          <p className="login-card__copy">
            Sign in with your saved account or use the demo credentials to explore the dashboard
            and boards right away.
          </p>
        </div>
        <span className="login-card__pill">Fast Access</span>
      </div>

      <div className="login-card__demo">
        <div>
          <p className="login-card__demo-title">Demo workspace</p>
          <p className="login-card__demo-copy">demo@trellis.com</p>
          <p className="login-card__demo-copy">password123</p>
        </div>
        <button
          type="button"
          className="secondary-button secondary-button--inverted login-card__demo-button"
          onClick={fillDemoAccount}
          disabled={isLoading}
        >
          Fill Demo
        </button>
      </div>

      <div className="login-card__trust-grid">
        <article className="login-card__trust-item">
          <strong>Instant redirect</strong>
          <span>Successful sign-in opens the dashboard immediately.</span>
        </article>
        <article className="login-card__trust-item">
          <strong>Saved session</strong>
          <span>Your browser keeps the current session for protected pages.</span>
        </article>
        <article className="login-card__trust-item">
          <strong>Safe reset</strong>
          <span>You can clear the session anytime from the login or dashboard view.</span>
        </article>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        <label className="login-form__field">
          <span>Email Address</span>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            autoComplete="email"
          />
        </label>

        <label className="login-form__field">
          <span>Password</span>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            autoComplete="current-password"
          />
        </label>

        {errorMessage ? <p className="form-message form-message--error">{errorMessage}</p> : null}

        <button type="submit" className="primary-button login-form__submit" disabled={isLoading}>
          {isLoading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="auth-card__switch">
        Need a fresh workspace? <Link to="/register">Create an account</Link>
      </p>
    </section>
  );
}

export default LoginForm;
