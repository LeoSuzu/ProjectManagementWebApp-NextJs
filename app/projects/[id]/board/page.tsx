import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import KanbanBoard, { type BoardTask } from "@/components/board/KanbanBoard";

type PageProps = { params: Promise<{ id: string }> };

// Per-project kanban board.
export default async function ProjectBoardPage({ params }: PageProps) {
  await requireUser();
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      tasks: {
        orderBy: { order: "asc" },
        include: {
          assignedTo: { select: { id: true, name: true, email: true } },
        },
      },
    },
  });

  if (!project) notFound();

  const boardTasks: BoardTask[] = project.tasks.map((t) => ({
    id: t.id,
    name: t.name,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    order: t.order,
    labels: t.labels,
    projectId: t.projectId,
    assignee: t.assignedTo,
  }));

  return (
    <main className="page-section">
      <div className="shell">
        <div className="section-header fade-up">
          <div>
            <h1 className="page-title">
              {project.name} <span className="gradient-text">board</span>
            </h1>
            <p className="page-lead">Drag cards between columns to update status.</p>
          </div>
          <div className="inline-actions">
            <Link className="nav-link" href={`/projects/${project.id}`}>
              Project details
            </Link>
            <Link className="nav-link" href={`/projects/${project.id}/automations`}>
              ⚙ Automations
            </Link>
            <Link className="nav-button" href={`/projects/${project.id}/tasks/new`}>
              + New task
            </Link>
          </div>
        </div>
        <KanbanBoard initialTasks={boardTasks} />
      </div>
    </main>
  );
}
