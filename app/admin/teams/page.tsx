import Link from "next/link";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export default async function AdminTeamsPage() {
  await requireAdmin();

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
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">Hallinta</p>
          <h2>Tiimit</h2>
          <p className="muted">Tiimien CRUD ja managerien hallinta admin-näkymästä.</p>
        </div>

        <Link className="nav-button" href="/admin/teams/new">
          Uusi tiimi
        </Link>
      </div>

      <div className="project-grid">
        {teams.map((team) => (
          <article className="project-card" key={team.id}>
            <h3>{team.name}</h3>
            <p className="muted">{team.motto || "Motto puuttuu vielä."}</p>
            <p className="muted">
              Manageri: {team.manager.name || team.manager.email}
            </p>
            <p className="muted">
              Projekti: {team.project?.name || "Ei liitettyä projektia"}
            </p>
            <p className="muted">Jäseniä: {team._count.members}</p>
            <div className="inline-actions">
              <Link className="nav-link" href={`/admin/teams/${team.id}`}>
                Avaa
              </Link>
              <Link className="nav-link" href={`/admin/teams/${team.id}/edit`}>
                Muokkaa
              </Link>
            </div>
            <DeleteResourceButton
              confirmText="Poistetaanko tämä tiimi varmasti?"
              endpoint={`/api/teams/${team.id}`}
              label="Poista"
              redirectTo="/admin/teams"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
