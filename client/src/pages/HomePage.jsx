import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getHealthStatus } from "../api/health";
import HealthStatusCard from "../components/common/HealthStatusCard";
import AppShell from "../components/layout/AppShell";

const defaultState = {
  status: "idle",
  message: "Press the button to confirm that both apps are running together.",
  checkedAt: ""
};

const landingHighlights = [
  {
    title: "Friendly first glance",
    description: "The homepage introduces the product fast, without forcing people into sign-in language."
  },
  {
    title: "Clear paths",
    description: "Returning users can log in fast, while new teams get a smoother onboarding route."
  },
  {
    title: "Real working flow",
    description: "The same colorful UI still runs on the live auth, workspace, and board APIs underneath."
  }
];

const sampleColumns = [
  {
    title: "Ideas",
    items: ["Map launch week", "Outline campaign board"]
  },
  {
    title: "In Motion",
    items: ["Review dashboard cards", "Sync team priorities"]
  },
  {
    title: "Ready",
    items: ["Share workspace", "Track done progress"]
  }
];

const heroStats = [
  {
    value: "Boards",
    label: "Shared spaces for launches, product work, and daily planning."
  },
  {
    value: "Activity",
    label: "Recent updates stay visible so teams can re-enter their flow quickly."
  },
  {
    value: "Momentum",
    label: "Filters, search, progress, and archive tools stay close to the work."
  }
];

function HomePage() {
  const [healthState, setHealthState] = useState(defaultState);

  async function runHealthCheck() {
    setHealthState({
      status: "loading",
      message: "Trying to reach the Express server...",
      checkedAt: ""
    });

    try {
      const data = await getHealthStatus();

      setHealthState({
        status: "success",
        message: data.message,
        checkedAt: new Date(data.timestamp).toLocaleString()
      });
    } catch (error) {
      setHealthState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "The frontend could not reach the backend.",
        checkedAt: new Date().toLocaleString()
      });
    }
  }

  useEffect(() => {
    runHealthCheck();
  }, []);

  return (
    <AppShell contentClassName="page-shell__content--fluid page-shell__content--landing">
      <section className="landing-hero">
        <div className="landing-hero__nav">
          <div>
            <p className="eyebrow">Trellis Public View</p>
            <p className="landing-hero__brand">Board planning for small teams that move fast.</p>
          </div>

          <div className="landing-hero__links">
            <Link className="ghost-link" to="/login">
              Sign In
            </Link>
            <Link className="primary-button primary-button--link" to="/register">
              Create Account
            </Link>
          </div>
        </div>

        <div className="landing-hero__body">
          <div className="landing-hero__copy">
            <h1>A true landing page should feel public, open, and separate from auth.</h1>
            <p className="landing-hero__text">
              Trellis gives small teams a brighter planning surface for boards, lists, and daily
              updates. Start with a quick demo login, create a real account, or jump straight into
              the dashboard if you already have a saved session.
            </p>

            <div className="landing-hero__actions">
              <Link className="primary-button primary-button--link" to="/register">
                Create an Account
              </Link>
              <Link className="secondary-button" to="/login">
                Use Demo Login
              </Link>
              <Link className="ghost-link" to="/workspace">
                Open Dashboard
              </Link>
            </div>

            <div className="landing-hero__stats">
              {heroStats.map((item) => (
                <article key={item.value} className="landing-hero__stat">
                  <strong>{item.value}</strong>
                  <p>{item.label}</p>
                </article>
              ))}
            </div>
          </div>

          <section className="landing-board-preview">
            <div className="landing-board-preview__header">
              <div>
                <p className="eyebrow eyebrow--soft">Live Board Preview</p>
                <h2>See the board rhythm before you ever open the dashboard.</h2>
              </div>
              <span className="landing-board-preview__badge">Color system</span>
            </div>

            <div className="landing-preview-columns">
              {sampleColumns.map((column) => (
                <article key={column.title} className="landing-preview-column">
                  <h3>{column.title}</h3>
                  <div className="landing-preview-column__cards">
                    {column.items.map((item) => (
                      <div key={item} className="landing-preview-card">
                        {item}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </section>

      <section className="landing-grid">
        <section className="landing-panel landing-panel--wide">
          <div className="landing-panel__header">
            <div>
              <p className="eyebrow eyebrow--soft">Why It Feels Better</p>
              <h2>Each part of the product now does one clear job.</h2>
            </div>
          </div>

          <div className="landing-highlight-grid">
            {landingHighlights.map((item) => (
              <article key={item.title} className="landing-highlight">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-panel">
          <div className="landing-panel__header">
            <div>
              <p className="eyebrow eyebrow--soft">Quick Routes</p>
              <h2>Start from the page that fits your moment.</h2>
            </div>
          </div>

          <div className="landing-route-list">
            <Link className="landing-route" to="/register">
              <strong>/register</strong>
              <span>Create a real account and move straight into your workspace.</span>
            </Link>
            <Link className="landing-route" to="/login">
              <strong>/login</strong>
              <span>Use the demo credentials or sign in with your saved user.</span>
            </Link>
            <Link className="landing-route" to="/workspace">
              <strong>/workspace</strong>
              <span>Open the dashboard and jump back into your boards.</span>
            </Link>
          </div>
        </section>
      </section>

      <HealthStatusCard
        status={healthState.status}
        message={healthState.message}
        checkedAt={healthState.checkedAt}
        onRefresh={runHealthCheck}
        isLoading={healthState.status === "loading"}
      />
    </AppShell>
  );
}

export default HomePage;
