import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { requireUser } from "@/lib/session";
import TaskForm from "@/app/admin/tasks/TaskForm";

type Props = { params: Promise<{ id: string }> };

export default async function NewProjectTaskPage({ params }: Props) {
  await requireUser();
  const session = await auth();
  const role = session?.user?.role;

  if (role !== "ADMIN" && role !== "PROJECT_MANAGER") {
    redirect("/projects");
  }

  const { id } = await params;

  const [project, users] = await Promise.all([
    prisma.project.findUnique({ where: { id }, select: { id: true, name: true } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);

  if (!project) notFound();

  const projects = [project];

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <Link className="nav-link" href={`/projects/${id}/tasks`}>
            ← Takaisin tehtäviin
          </Link>
          <p className="status-badge" style={{ marginTop: "1rem" }}>Uusi tehtävä</p>
          <h1 className="page-title">{project.name}</h1>
          <p className="page-lead">Luo uusi tehtävä tähän projektiin.</p>
          <TaskForm
            mode="create"
            initialProjectId={project.id}
            projects={projects}
            users={users}
            redirectTo={`/projects/${id}/tasks`}
          />
        </section>
      </div>
    </main>
  );
}
