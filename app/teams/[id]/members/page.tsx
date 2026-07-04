import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { canViewTeamMembers } from "@/lib/permissions";

type TeamMembersPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TeamMembersPage({ params }: TeamMembersPageProps) {
  const currentUser = await requireUser();
  const { id } = await params;

  const allowed = await canViewTeamMembers(id, currentUser.id, currentUser.role);
  if (!allowed) {
    redirect("/teams");
  }

  const team = await prisma.team.findUnique({
    where: { id },
    include: {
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
      manager: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  if (!team) {
    notFound();
  }

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <h1 className="page-title">Tiimin jäsenet</h1>
          <p className="page-lead">
            Tämä sivu on näkyvissä tiimin jäsenille, projektipäälliköille ja
            admineille.
          </p>

          <div className="detail-list">
            <div className="detail-row">
              <strong>Tiimi</strong>
              <span>{team.name}</span>
            </div>
            <div className="detail-row">
              <strong>Projektipäällikkö</strong>
              <span>{team.manager.name || team.manager.email}</span>
            </div>
          </div>

          <section className="project-grid" style={{ marginTop: 24 }}>
            {team.members.map((member: (typeof team.members)[number]) => (
              <article className="project-card" key={member.id}>
                <h2>{member.user.name || member.user.email}</h2>
                <p className="muted">{member.user.email}</p>
                <p className="muted">Rooli: {member.user.role}</p>
              </article>
            ))}
          </section>

          <div className="nav-links" style={{ justifyContent: "flex-start", marginTop: 20 }}>
            <Link className="nav-link" href={`/teams/${team.id}/members/edit`}>
              Muokkaa jäseniä
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
