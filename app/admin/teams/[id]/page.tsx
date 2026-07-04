import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

type AdminTeamDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminTeamDetailPage({
  params,
}: AdminTeamDetailPageProps) {
  await requireAdmin();
  const { id } = await params;

  const team = await prisma.team.findUnique({
    where: { id },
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
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      },
    },
  });

  if (!team) {
    notFound();
  }

  return (
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">Tiimi</p>
          <h2>{team.name}</h2>
          <p className="muted">{team.motto || "Motto puuttuu vielä."}</p>
        </div>

        <Link className="nav-button" href={`/admin/teams/${team.id}/edit`}>
          Muokkaa tiimiä
        </Link>
      </div>

      <div className="detail-list">
        <div className="detail-row">
          <strong>Manageri</strong>
          <span>{team.manager.name || team.manager.email}</span>
        </div>
        <div className="detail-row">
          <strong>Projekti</strong>
          <span>{team.project ? `${team.project.name} (${team.project.status})` : "Ei projektia"}</span>
        </div>
        <div className="detail-row">
          <strong>Jäseniä</strong>
          <span>{team.members.length}</span>
        </div>
      </div>

      <div className="project-grid">
        {team.members.map((member) => (
          <article className="project-card" key={member.id}>
            <p className="status-badge">{member.user.role}</p>
            <strong>{member.user.name || member.user.email}</strong>
            <span className="muted">{member.user.email}</span>
            <Link className="nav-link" href={`/admin/users/${member.user.id}`}>
              Avaa käyttäjä
            </Link>
          </article>
        ))}
      </div>

      <div className="inline-actions">
        <Link className="nav-link" href={`/teams/${team.id}/members/edit`}>
          Muokkaa jäseniä
        </Link>
      </div>

      <DeleteResourceButton
        confirmText="Poistetaanko tämä tiimi varmasti?"
        endpoint={`/api/teams/${team.id}`}
        label="Poista tiimi"
        redirectTo="/admin/teams"
      />
    </section>
  );
}
