function HealthStatusCard({ status, message, checkedAt, onRefresh, isLoading }) {
  const badgeLabel = {
    idle: "Waiting",
    loading: "Checking",
    success: "Connected",
    error: "Error"
  }[status];

  return (
    <section className="status-card">
      <div className="status-card__header">
        <div>
          <p className="eyebrow">System Status</p>
          <h2>Frontend and API connection</h2>
        </div>
        <span className={`status-badge status-badge--${status}`}>{badgeLabel}</span>
      </div>

      <p className="status-card__message">{message}</p>

      <button
        type="button"
        className="primary-button"
        onClick={onRefresh}
        disabled={isLoading}
      >
        {isLoading ? "Checking..." : "Run Health Check"}
      </button>

      {checkedAt ? <p className="status-card__meta">Last checked: {checkedAt}</p> : null}
    </section>
  );
}

export default HealthStatusCard;
