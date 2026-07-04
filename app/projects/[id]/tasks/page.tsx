import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

const statusLabel: Record<string, string> = {
  TODO: "Tekemättä",
  IN_PROGRESS: "Työn alla",
  DONE: "Valmis",
};

export default async function ProjectTasksPage({ params }: Props) {
  await requireUser();
  const { id } = await params;
  const session = await auth();
  const role = session?.user?.role;

  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, name: true },
  });

  if (!project) notFound();

  const tasks = await prisma.task.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    include: {
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <div className="section-header">
            <div>
              <Link className="nav-link" href={`/projects/${id}`}>
                ← Takaisin projektiin
              </Link>
              <h1 className="page-title" style={{ marginTop: "0.5rem" }}>Tehtävät — {project.name}</h1>
              <p className="page-lead">Kaikki tähän projektiin liitetyt tehtävät.</p>
            </div>
            {(role === "ADMIN" || role === "PROJECT_MANAGER") && (
              <Link className="nav-button" href={`/projects/${id}/tasks/new`}>
                Luo tehtävä
              </Link>
            )}
          </div>

          {tasks.length === 0 ? (
            <p className="muted">Projektilla ei ole tehtäviä vielä.</p>
          ) : (
            <div className="project-grid">
              {tasks.map((task) => (
                <article className="project-card" key={task.id}>
                  <p className="status-badge">{statusLabel[task.status] ?? task.status}</p>
                  <h3>{task.name}</h3>
                  <p className="muted">{task.description || "Kuvaus puuttuu."}</p>
                  <p className="muted">
                    Vastuuhenkilö:{" "}
                    {task.assignedTo
                      ? task.assignedTo.name || task.assignedTo.email
                      : "Ei vastuuhenkilöä"}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
