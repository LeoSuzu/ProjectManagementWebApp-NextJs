// Skeleton for the dashboard while server data loads.
export default function DashboardLoading() {
  return (
    <main className="page-section">
      <div className="shell">
        <span className="skeleton-loading-label">Summoning the dashboard…</span>
        <div className="skeleton skeleton-title" />
        <div className="stat-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="stat-card">
              <div className="skeleton" style={{ height: 34, width: 60 }} />
              <div className="skeleton skeleton-text-short" />
            </div>
          ))}
        </div>
        <div className="dash-grid">
          <div className="chart-card">
            <div className="skeleton" style={{ height: 180 }} />
          </div>
          <div className="chart-card">
            <div className="skeleton" style={{ height: 180 }} />
          </div>
        </div>
      </div>
    </main>
  );
}
