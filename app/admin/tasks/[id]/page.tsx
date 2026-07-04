import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";

type Props = { params: Promise<{ id: string }> };

const statusLabel: Record<string, string> = {
  TODO: "Tekemättä",
  IN_PROGRESS: "Työn alla",
  DONE: "Valmis",
};

export default async function AdminTaskDetailPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  if (!task) notFound();

  return (
    <section className="form-card">
      <p className="status-badge">{statusLabel[task.status] ?? task.status}</p>
      <h2>{task.name}</h2>
      <p className="muted">Tehtävän perustiedot.</p>

      <div className="detail-list">
        <div className="detail-row">
          <strong>Kuvaus</strong>
          <span>{task.description || "Kuvausta ei annettu."}</span>
        </div>
        <div className="detail-row">
          <strong>Projekti</strong>
          <span>{task.project.name}</span>
        </div>
        <div className="detail-row">
          <strong>Vastuuhenkilö</strong>
          <span>
            {task.assignedTo
              ? task.assignedTo.name || task.assignedTo.email
              : "Ei vastuuhenkilöä"}
          </span>
        </div>
        <div className="detail-row">
          <strong>Luotu</strong>
          <span>{task.createdAt.toLocaleString("fi-FI")}</span>
        </div>
        <div className="detail-row">
          <strong>Päivitetty</strong>
          <span>{task.updatedAt.toLocaleString("fi-FI")}</span>
        </div>
      </div>

      <div className="inline-actions">
        <Link className="nav-link" href={`/admin/tasks/${task.id}/edit`}>
          Muokkaa
        </Link>
        <Link className="nav-link" href="/admin/tasks">
          Takaisin listaan
        </Link>
      </div>

      <DeleteResourceButton
        confirmText="Poistetaanko tämä tehtävä varmasti?"
        endpoint={`/api/tasks/${task.id}`}
        label="Poista tehtävä"
        redirectTo="/admin/tasks"
        successMessage="Tehtävä poistettu."
      />
    </section>
  );
}
