// Next.js lataa tämän tiedoston automaattisesti ennen kuin page.tsx:n data on valmis.
// Käyttäjä näkee skeleton-kortit tyhjien rivien sijaan.
export default function AdminTasksLoading() {
  return (
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">Hallinta</p>
          <h2>Tehtävät</h2>
          <p className="skeleton-loading-label">Ladataan tehtäviä...</p>
        </div>
      </div>
      <div className="project-grid">
        {Array.from({ length: 4 }).map((_, i) => (
          <article className="project-card skeleton-card" key={i}>
            <div className="skeleton skeleton-badge" />
            <div className="skeleton skeleton-title" />
            <div className="skeleton skeleton-text" />
            <div className="skeleton skeleton-text-short" />
          </article>
        ))}
      </div>
    </section>
  );
}
