import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

type TeamDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TeamDetailPage({ params }: TeamDetailPageProps) {
  await requireUser();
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
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <h1 className="page-title">{team.name}</h1>
          <p className="page-lead">
            Tässä näkyvät tiimin perustiedot, projektipäällikkö, projekti ja
            jäsenmäärä yhdellä silmäyksellä.
          </p>

          <div className="detail-list">
            <div className="detail-row">
              <strong>Motto</strong>
              <span>{team.motto || "Ei mottoa vielä."}</span>
            </div>
            <div className="detail-row">
              <strong>Projektipäällikkö</strong>
              <span>{team.manager.name || team.manager.email}</span>
            </div>
            <div className="detail-row">
              <strong>Projekti</strong>
              <span>
                {team.project ? `${team.project.name} (${team.project.status})` : "Ei liitettyä projektia"}
              </span>
            </div>
            <div className="detail-row">
              <strong>Jäseniä</strong>
              <span>{team.members.length}</span>
            </div>
          </div>

          <div className="nav-links" style={{ justifyContent: "flex-start", marginTop: 20 }}>
            <Link className="nav-link" href={`/teams/${team.id}/members`}>
              Jäsensivu
            </Link>
            <Link className="nav-link" href={`/teams/${team.id}/members/edit`}>
              Muokkaa jäseniä
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
