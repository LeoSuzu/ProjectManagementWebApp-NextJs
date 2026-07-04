import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function ProjectsPage() {
  await requireUser();

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  type ProjectListRow = (typeof projects)[number];

  return (
    <main className="page-section">
      <div className="shell">
        <section className="section-header">
          <div>
            <p className="status-badge">Projektit</p>
            <h1 className="page-title">Projektit</h1>
            <p className="page-lead">
              Tästä näkymästä löydät kaikki järjestelmään tallennetut projektit.
              Voit avata yksittäisen projektin tiedot tai luoda kokonaan uuden projektin.
            </p>
          </div>

          <Link className="nav-button" href="/projects/new">
            Luo projekti
          </Link>
        </section>

        <section className="project-grid">
          {projects.map((project: ProjectListRow) => (
            <article className="project-card" key={project.id}>
              <p className="status-badge">{project.status}</p>
              <h2>{project.name}</h2>
              <p className="muted">
                {project.description || "Tähän projektiin ei ole vielä lisätty kuvausta."}
              </p>
              <p className="muted">
                Luoja: {project.createdBy?.name || project.createdBy?.email || "Tuntematon"}
              </p>
              <Link className="nav-link" href={`/projects/${project.id}`}>
                Avaa projektin tiedot
              </Link>
            </article>
          ))}

          {projects.length === 0 ? (
            <section className="project-card">
              <h2>Ei projekteja vielä</h2>
              <p className="muted">
                Tällä hetkellä lista on tyhjä, eli nyt olisi hyvä hetki luoda ensimmäinen.
              </p>
            </section>
          ) : null}
        </section>
      </div>
    </main>
  );
}
