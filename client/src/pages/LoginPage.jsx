import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../api/auth";
import LoginForm from "../features/auth/LoginForm";
import { clearAuthSession, getAuthSession, saveAuthSession } from "../features/auth/authSession";
import AppShell from "../components/layout/AppShell";

const authHighlights = [
  {
    title: "Quick return path",
    description: "The sign-in view is tuned for getting back into your boards with very little friction."
  },
  {
    title: "Demo friendly",
    description: "One click fills the live demo credentials so the dashboard is only a moment away."
  },
  {
    title: "Sticky sessions",
    description: "Successful login keeps the browser session ready for the protected workspace pages."
  }
];

function LoginPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [session, setSession] = useState(null);

  useEffect(() => {
    setSession(getAuthSession());
  }, []);

  async function handleLogin(credentials) {
    setIsLoading(true);
    setSuccessMessage("");

    try {
      const data = await loginUser(credentials);
      const nextSession = {
        token: data.token,
        user: data.user,
        loggedInAt: data.loggedInAt
      };

      saveAuthSession(nextSession);
      setSession(nextSession);
      setSuccessMessage(data.message);
      navigate("/workspace", { replace: true });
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
      <section className="auth-stage">
        <section className="auth-showcase">
          <div className="auth-showcase__nav">
            <Link className="ghost-link" to="/">
              Back to Home
            </Link>
            <Link className="ghost-link" to="/register">
              Create Account
            </Link>
            <Link className="ghost-link" to="/workspace">
              Workspace Preview
            </Link>
          </div>

          <div className="auth-showcase__hero">
            <p className="eyebrow">Trellis Access</p>
            <h1>Sign in through a cleaner, faster entry point.</h1>
            <p className="auth-showcase__copy">
              This page is built for returning users who want to get back to the dashboard fast,
              check recent work, and open the right board without re-learning the interface.
            </p>
          </div>

          <div className="auth-showcase__metrics">
            <article className="auth-metric">
              <span>Demo</span>
              <p>Live credentials ready for instant testing</p>
            </article>
            <article className="auth-metric">
              <span>1 Tap</span>
              <p>Fill the demo account without typing</p>
            </article>
            <article className="auth-metric">
              <span>Saved</span>
              <p>Session stays available for protected routes</p>
            </article>
          </div>

          <div className="auth-showcase__rail">
            {authHighlights.map((item) => (
              <article key={item.title} className="auth-rail-card">
                <h2>{item.title}</h2>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="auth-stage__stack">
          <LoginForm onLogin={handleLogin} isLoading={isLoading} />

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
                  <strong>Logged in:</strong> {new Date(session.loggedInAt).toLocaleString()}
                </p>
                <p className="session-details__token">
                  <strong>Token:</strong> {session.token}
                </p>
                <button type="button" className="secondary-button" onClick={handleClearSession}>
                  Clear Saved Session
                </button>
              </div>
            ) : (
              <p className="status-card__message">
                No session is saved yet. Use the demo account or sign in with a registered user.
              </p>
            )}
          </section>
        </div>
      </section>
    </AppShell>
  );
}

export default LoginPage;
