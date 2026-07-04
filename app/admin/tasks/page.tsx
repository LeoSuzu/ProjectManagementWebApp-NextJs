import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";

const statusLabel: Record<string, string> = {
  TODO: "Tekemättä",
  IN_PROGRESS: "Työn alla",
  DONE: "Valmis",
};

export default async function AdminTasksPage() {
  await requireAdmin();

  const tasks = await prisma.task.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return (
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">Hallinta</p>
          <h2>Tehtävät</h2>
          <p className="muted">Kaikki tehtävät projekteittain. Voit luoda, muokata ja poistaa tehtäviä.</p>
        </div>
        <Link className="nav-button" href="/admin/tasks/new">
          Uusi tehtävä
        </Link>
      </div>

      <div className="project-grid">
        {tasks.length === 0 ? (
          <p className="muted">Tehtäviä ei löytynyt.</p>
        ) : (
          tasks.map((task) => (
            <article className="project-card" key={task.id}>
              <p className="status-badge">{statusLabel[task.status] ?? task.status}</p>
              <h3>{task.name}</h3>
              <p className="muted">{task.description || "Kuvaus puuttuu."}</p>
              <p className="muted">Projekti: {task.project.name}</p>
              <p className="muted">
                Vastuuhenkilö:{" "}
                {task.assignedTo
                  ? task.assignedTo.name || task.assignedTo.email
                  : "Ei vastuuhenkilöä"}
              </p>
              <div className="inline-actions">
                <Link className="nav-link" href={`/admin/tasks/${task.id}`}>
                  Avaa
                </Link>
                <Link className="nav-link" href={`/admin/tasks/${task.id}/edit`}>
                  Muokkaa
                </Link>
              </div>
              <DeleteResourceButton
                confirmText="Poistetaanko tämä tehtävä varmasti?"
                endpoint={`/api/tasks/${task.id}`}
                label="Poista"
                redirectTo="/admin/tasks"
                successMessage="Tehtävä poistettu."
              />
            </article>
          ))
        )}
      </div>
    </section>
  );
}
