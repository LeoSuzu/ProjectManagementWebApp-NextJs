// Next.js näyttää tämän komponentin automaattisesti kun my-tasks/page.tsx odottaa dataa.
export default function MyTasksLoading() {
  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <div className="skeleton skeleton-badge" />
          <div className="skeleton skeleton-title" style={{ marginTop: "1rem" }} />
          <p className="skeleton-loading-label" style={{ marginTop: "0.75rem" }}>
            Ladataan tehtäviä...
          </p>
          <div className="project-grid" style={{ marginTop: "1rem" }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <article className="project-card skeleton-card" key={i}>
                <div className="skeleton skeleton-badge" />
                <div className="skeleton skeleton-title" />
                <div className="skeleton skeleton-text" />
                <div className="skeleton skeleton-text-short" />
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
