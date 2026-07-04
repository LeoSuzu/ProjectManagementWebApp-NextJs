import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function MyProjectsPage() {
  const currentUser = await requireUser();

  const links = await prisma.projectMember.findMany({
    where: {
      userId: currentUser.id,
    },
    include: {
      project: true,
    },
    orderBy: {
      project: {
        name: "asc",
      },
    },
  });

  const createdProjects = await prisma.project.findMany({
    where: {
      createdById: currentUser.id,
    },
    orderBy: { name: "asc" },
  });

  const visibleProjects = new Map<string, { id: string; name: string; status: string; source: string }>();

  for (const link of links) {
    visibleProjects.set(link.project.id, {
      id: link.project.id,
      name: link.project.name,
      status: link.project.status,
      source: `Projektijäsenyys (${link.role})`,
    });
  }

  for (const project of createdProjects) {
    if (!visibleProjects.has(project.id)) {
      visibleProjects.set(project.id, {
        id: project.id,
        name: project.name,
        status: project.status,
        source: "Projektin luoja",
      });
    }
  }

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <h1 className="page-title">Omat projektit</h1>
          <p className="page-lead">
            Tämä näkymä kokoaa yhteen ne projektit, joissa käyttäjä on jäsenenä
            tai joiden luoja hän on.
          </p>

          <section className="project-grid">
            {[...visibleProjects.values()].map((project) => (
              <article className="project-card" key={project.id}>
                <p className="status-badge">{project.status}</p>
                <h2>{project.name}</h2>
                <p className="muted">{project.source}</p>
                <Link className="nav-link" href={`/projects/${project.id}`}>
                  Avaa projektin tiedot
                </Link>
              </article>
            ))}

            {visibleProjects.size === 0 ? (
              <article className="project-card">
                <h2>Ei projekteja vielä</h2>
                <p className="muted">
                  Tähän näkymään ilmestyy sisältöä, kun käyttäjä lisätään jonkin
                  projektin jäseneksi.
                </p>
              </article>
            ) : null}
          </section>
        </section>
      </div>
    </main>
  );
}
