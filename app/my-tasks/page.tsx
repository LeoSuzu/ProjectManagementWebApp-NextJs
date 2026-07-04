import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { auth } from "@/lib/auth";

const statusLabel: Record<string, string> = {
  TODO: "Tekemättä",
  IN_PROGRESS: "Työn alla",
  DONE: "Valmis",
};

export default async function MyTasksPage() {
  await requireUser();
  const session = await auth();
  const userId = session?.user?.id;

  // Simuloi hidasta tietokantakyselyä, jotta näemme latausilmoituksen.
  // await new Promise((r) => setTimeout(r, 8000));

  const tasks = await prisma.task.findMany({
    where: { assignedToId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { id: true, name: true } },
    },
  });

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <p className="status-badge">Tehtävät</p>
          <h1 className="page-title">Omat tehtävät</h1>
          <p className="page-lead">Kaikki sinulle osoitetut tehtävät.</p>

          {tasks.length === 0 ? (
            <p className="muted">Sinulle ei ole osoitettu tehtäviä.</p>
          ) : (
            <div className="project-grid">
              {tasks.map((task) => (
                <article className="project-card" key={task.id}>
                  <p className="status-badge">{statusLabel[task.status] ?? task.status}</p>
                  <h3>{task.name}</h3>
                  <p className="muted">{task.description || "Kuvaus puuttuu."}</p>
                  <p className="muted">
                    Projekti:{" "}
                    <Link className="nav-link" href={`/projects/${task.project.id}/tasks`}>
                      {task.project.name}
                    </Link>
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
