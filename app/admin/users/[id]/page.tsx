import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

type AdminUserDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminUserDetailPage({
  params,
}: AdminUserDetailPageProps) {
  await requireAdmin();
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      createdProjects: {
        select: {
          id: true,
          name: true,
          status: true,
        },
        orderBy: { createdAt: "desc" },
      },
      managedTeams: {
        select: {
          id: true,
          name: true,
        },
        orderBy: { createdAt: "desc" },
      },
      teamMemberships: {
        include: {
          team: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      projectLinks: {
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">{user.role}</p>
          <h2>{user.name || "Nimetön käyttäjä"}</h2>
          <p className="muted">{user.email}</p>
        </div>

        <Link className="nav-button" href={`/admin/users/${user.id}/edit`}>
          Muokkaa käyttäjää
        </Link>
      </div>

      <div className="detail-list">
        <div className="detail-row">
          <strong>Luotu</strong>
          <span>{user.createdAt.toLocaleString("fi-FI")}</span>
        </div>
        <div className="detail-row">
          <strong>Luodut projektit</strong>
          <span>{user.createdProjects.length}</span>
        </div>
        <div className="detail-row">
          <strong>Hallinnoidut tiimit</strong>
          <span>{user.managedTeams.length}</span>
        </div>
        <div className="detail-row">
          <strong>Projektijäsenyydet</strong>
          <span>{user.projectLinks.length}</span>
        </div>
      </div>

      <div className="project-grid">
        {user.createdProjects.map((project) => (
          <article className="project-card" key={project.id}>
            <p className="status-badge">{project.status}</p>
            <strong>{project.name}</strong>
            <Link className="nav-link" href={`/admin/projects/${project.id}`}>
              Avaa projekti
            </Link>
          </article>
        ))}

        {user.managedTeams.map((team) => (
          <article className="project-card" key={team.id}>
            <p className="status-badge">Manageroi</p>
            <strong>{team.name}</strong>
            <Link className="nav-link" href={`/admin/teams/${team.id}`}>
              Avaa tiimi
            </Link>
          </article>
        ))}
      </div>

      <DeleteResourceButton
        confirmText="Poistetaanko tämä käyttäjä varmasti?"
        endpoint={`/api/users/${user.id}`}
        label="Poista käyttäjä"
        redirectTo="/admin/users"
      />
    </section>
  );
}
