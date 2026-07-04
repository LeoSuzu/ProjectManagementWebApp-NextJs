import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import TaskForm from "@/app/admin/tasks/TaskForm";

export default async function AdminNewTaskPage() {
  await requireAdmin();

  const [projects, users] = await Promise.all([
    prisma.project.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Uusi tehtävä</h2>
      <p className="muted">Luo uusi tehtävä ja liitä se projektiin.</p>
      <TaskForm mode="create" projects={projects} users={users} />
    </section>
  );
}
