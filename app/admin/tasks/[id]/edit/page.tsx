import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import TaskForm from "@/app/admin/tasks/TaskForm";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditTaskPage({ params }: Props) {
  await requireAdmin();
  const { id } = await params;

  const [task, projects, users] = await Promise.all([
    prisma.task.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        status: true,
        priority: true,
        dueDate: true,
        labels: true,
        projectId: true,
        assignedToId: true,
      },
    }),
    prisma.project.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);

  if (!task) notFound();

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Muokkaa tehtävää</h2>
      <p className="muted">Päivitä tehtävän tiedot.</p>
      <TaskForm
        mode="edit"
        taskId={task.id}
        initialName={task.name}
        initialDescription={task.description ?? ""}
        initialStatus={task.status}
        initialPriority={task.priority}
        initialDueDate={task.dueDate ? task.dueDate.toISOString().slice(0, 10) : ""}
        initialLabels={task.labels}
        initialProjectId={task.projectId}
        initialAssignedToId={task.assignedToId ?? ""}
        projects={projects}
        users={users}
      />
    </section>
  );
}
