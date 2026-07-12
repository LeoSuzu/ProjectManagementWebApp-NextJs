import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";

type ProjectDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  await requireUser();
  const { id } = await params;
  const session = await auth();
  const role = session?.user?.role;

  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <p className="status-badge">{project.status}</p>
          <h1 className="page-title">{project.name}</h1>
          <p className="page-lead">
            Täältä näet projektin perustiedot, nykyisen tilan ja sen kuka projektin on luonut.
          </p>

          <div className="detail-list">
            <div className="detail-row">
              <strong>Kuvaus</strong>
              <span>{project.description || "Kuvausta ei ole annettu."}</span>
            </div>
            <div className="detail-row">
              <strong>Lisätietolinkki</strong>
              <span>{project.specDocumentLink || "Linkkiä ei ole annettu."}</span>
            </div>
            <div className="detail-row">
              <strong>Luoja</strong>
              <span>
                {project.createdBy?.name || project.createdBy?.email || "Tuntematon"} (
                {project.createdBy?.role || "Ei tiedossa"})
              </span>
            </div>
            <div className="detail-row">
              <strong>Luotu</strong>
              <span>{project.createdAt.toLocaleString("fi-FI")}</span>
            </div>
          </div>

          <div className="inline-actions" style={{ marginTop: "1.5rem" }}>
            <Link className="nav-button" href={`/projects/${project.id}/board`}>
              Kanban board
            </Link>
            <Link className="nav-link" href={`/projects/${project.id}/tasks`}>
              Projektin tehtävät
            </Link>
            {(role === "ADMIN" || role === "PROJECT_MANAGER") && (
              <>
                <Link className="nav-link" href={`/projects/${project.id}/tasks/new`}>
                  Luo tehtävä
                </Link>
                <Link className="nav-link" href={`/projects/${project.id}/automations`}>
                  ⚙ Automations
                </Link>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
