import Link from "next/link";
import { notFound } from "next/navigation";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

type AdminProjectDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminProjectDetailPage({
  params,
}: AdminProjectDetailPageProps) {
  await requireAdmin();
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      teams: {
        select: {
          id: true,
          name: true,
        },
        orderBy: { createdAt: "desc" },
      },
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">{project.status}</p>
          <h2>{project.name}</h2>
          <p className="muted">{project.description || "Kuvaus puuttuu vielä."}</p>
        </div>

        <Link className="nav-button" href={`/admin/projects/${project.id}/edit`}>
          Muokkaa projektia
        </Link>
      </div>

      <div className="detail-list">
        <div className="detail-row">
          <strong>Spec-linkki</strong>
          <span>{project.specDocumentLink || "Linkkiä ei ole annettu."}</span>
        </div>
        <div className="detail-row">
          <strong>Luoja</strong>
          <span>{project.createdBy?.name || project.createdBy?.email || "Tuntematon"}</span>
        </div>
        <div className="detail-row">
          <strong>Tiimejä</strong>
          <span>{project.teams.length}</span>
        </div>
        <div className="detail-row">
          <strong>Projektijäseniä</strong>
          <span>{project.members.length}</span>
        </div>
      </div>

      <div className="project-grid">
        {project.teams.map((team) => (
          <article className="project-card" key={team.id}>
            <p className="status-badge">Tiimi</p>
            <strong>{team.name}</strong>
            <Link className="nav-link" href={`/admin/teams/${team.id}`}>
              Avaa tiimi
            </Link>
          </article>
        ))}
      </div>

      <DeleteResourceButton
        confirmText="Poistetaanko tämä projekti varmasti?"
        endpoint={`/api/projects/${project.id}`}
        label="Poista projekti"
        redirectTo="/admin/projects"
      />
    </section>
  );
}
