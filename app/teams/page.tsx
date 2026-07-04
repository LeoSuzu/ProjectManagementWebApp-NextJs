import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function TeamsPage() {
  await requireUser();

  const teams = await prisma.team.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      manager: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      project: {
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
      _count: {
        select: {
          members: true,
        },
      },
    },
  });

  return (
    <main className="page-section">
      <div className="shell">
        <section className="section-header">
          <div>
            <p className="status-badge">Tiimit</p>
            <h1 className="page-title">Tiimit</h1>
            <p className="page-lead">
              Tästä löydät kaikki tiimit, niiden vastuuhenkilöt, jäsenmäärät ja
              mahdolliset liitetyt projektit.
            </p>
          </div>
        </section>

        <section className="project-grid">
          {teams.map((team: (typeof teams)[number]) => (
            <article className="project-card" key={team.id}>
              <h2>{team.name}</h2>
              <p className="muted">{team.motto || "Tällä tiimillä ei ole vielä mottoa."}</p>
              <p className="muted">
                Projektipäällikkö: {team.manager.name || team.manager.email}
              </p>
              <p className="muted">Jäseniä: {team._count.members}</p>
              <p className="muted">
                Projekti: {team.project?.name || "Ei liitettyä projektia vielä"}
              </p>
              <div className="nav-links" style={{ justifyContent: "flex-start", marginTop: 12 }}>
                <Link className="nav-link" href={`/teams/${team.id}`}>
                  Avaa tiimin tiedot
                </Link>
                <Link className="nav-link" href={`/teams/${team.id}/members`}>
                  Katso jäsenet
                </Link>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
