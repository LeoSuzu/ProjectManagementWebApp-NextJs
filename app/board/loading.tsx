// Skeleton for the global board while server data loads.
export default function BoardLoading() {
  return (
    <main className="page-section">
      <div className="shell">
        <span className="skeleton-loading-label">Dealing the cards…</span>
        <div className="skeleton skeleton-title" />
        <div className="board-wrap">
          <div className="board">
            {[0, 1, 2, 3, 4].map((col) => (
              <div key={col} className="board-col">
                <div className="skeleton" style={{ height: 22, width: "70%" }} />
                {[0, 1, 2].map((card) => (
                  <div key={card} className="skeleton" style={{ height: 74 }} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
