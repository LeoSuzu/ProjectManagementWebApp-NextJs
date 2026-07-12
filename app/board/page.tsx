import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import KanbanBoard, { type BoardTask } from "@/components/board/KanbanBoard";

// Global kanban board — every task across all projects.
export default async function GlobalBoardPage() {
  await requireUser();

  const tasks = await prisma.task.findMany({
    orderBy: { order: "asc" },
    include: {
      project: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  const boardTasks: BoardTask[] = tasks.map((t) => ({
    id: t.id,
    name: t.name,
    status: t.status,
    priority: t.priority,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    order: t.order,
    labels: t.labels,
    projectId: t.projectId,
    projectName: t.project.name,
    assignee: t.assignedTo,
  }));

  return (
    <main className="page-section">
      <div className="shell">
        <div className="section-header fade-up">
          <div>
            <h1 className="page-title">
              Board <span className="gradient-text">— all projects</span>
            </h1>
            <p className="page-lead">Drag cards between columns to update status.</p>
          </div>
        </div>
        <KanbanBoard initialTasks={boardTasks} showProject />
      </div>
    </main>
  );
}
