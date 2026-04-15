import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { registerUser } from "../api/auth";
import AppShell from "../components/layout/AppShell";
import RegisterForm from "../features/auth/RegisterForm";
import { clearAuthSession, getAuthSession, saveAuthSession } from "../features/auth/authSession";

const registerBenefits = [
  {
    title: "Onboarding first",
    description: "This page is paced for setup, so first-time users get more guidance than the login flow."
  },
  {
    title: "Immediate session",
    description: "A successful registration saves the session right away so there is no extra sign-in loop."
  },
  {
    title: "Dashboard ready",
    description: "After account creation, the same protected workspace and board tools are ready to use."
  }
];

const registerSteps = [
  "Choose your name, email, and password.",
  "Get a live session as soon as registration succeeds.",
  "Open the dashboard without switching back to demo access."
];

function RegisterPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [session, setSession] = useState(null);

  useEffect(() => {
    setSession(getAuthSession());
  }, []);

  async function handleRegister(payload) {
    setIsLoading(true);
    setSuccessMessage("");

    try {
      const data = await registerUser(payload);
      const nextSession = {
        token: data.token,
        user: data.user,
        loggedInAt: data.loggedInAt
      };

      saveAuthSession(nextSession);
      setSession(nextSession);
      setSuccessMessage(data.message);
    } finally {
      setIsLoading(false);
    }
  }

  function handleClearSession() {
    clearAuthSession();
    setSession(null);
    setSuccessMessage("");
  }

  return (
    <AppShell contentClassName="page-shell__content--fluid page-shell__content--auth">
      <section className="register-stage">
        <div className="auth-stage__stack">
          <RegisterForm onRegister={handleRegister} isLoading={isLoading} />

          <section className="auth-session-card">
            <div className="auth-session-card__header">
              <div>
                <p className="eyebrow">Session State</p>
                <h2>Current browser session</h2>
              </div>
              <span className={`status-badge status-badge--${session ? "success" : "idle"}`}>
                {session ? "Saved" : "Empty"}
              </span>
            </div>

            {successMessage ? <p className="form-message form-message--success">{successMessage}</p> : null}

            {session ? (
              <div className="session-details">
                <p>
                  <strong>Name:</strong> {session.user.name}
                </p>
                <p>
                  <strong>Email:</strong> {session.user.email}
                </p>
                <p>
                  <strong>Started:</strong> {new Date(session.loggedInAt).toLocaleString()}
                </p>
                <p className="session-details__token">
                  <strong>Token:</strong> {session.token}
                </p>
                <div className="session-actions">
                  <button type="button" className="secondary-button" onClick={handleClearSession}>
                    Clear Session
                  </button>
                  <Link className="primary-button primary-button--link" to="/workspace">
                    Go to Workspace
                  </Link>
                </div>
              </div>
            ) : (
              <p className="status-card__message">
                Register a user to create a saved session, then continue into the workspace.
              </p>
            )}
          </section>
        </div>

        <section className="register-showcase">
          <div className="auth-showcase__nav">
            <Link className="ghost-link register-showcase__link" to="/">
              Back to Home
            </Link>
            <Link className="ghost-link register-showcase__link" to="/login">
              Already have an account?
            </Link>
          </div>

          <div className="register-showcase__hero">
            <p className="eyebrow eyebrow--dark">Trellis Setup</p>
            <h1>Create an account through a calmer, more helpful onboarding flow.</h1>
            <p className="register-showcase__copy">
              Registration now feels like a true setup screen, with clear guidance, sample details
              for testing, and a smooth path into the workspace dashboard.
            </p>
          </div>

          <div className="register-benefit-grid">
            {registerBenefits.map((item) => (
              <article key={item.title} className="register-benefit-card">
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </article>
            ))}
          </div>

          <section className="register-steps">
            <p className="register-steps__title">What happens after you register</p>
            {registerSteps.map((step, index) => (
              <article key={step} className="register-step">
                <span className="register-step__number">0{index + 1}</span>
                <p>{step}</p>
              </article>
            ))}
          </section>
        </section>
      </section>
    </AppShell>
  );
}

export default RegisterPage;
