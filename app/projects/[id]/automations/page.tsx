import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import AutomationManager, { type Rule } from "@/components/automations/AutomationManager";

type PageProps = { params: Promise<{ id: string }> };

// Automation rules for a project. Visible to ADMIN / PROJECT_MANAGER.
export default async function ProjectAutomationsPage({ params }: PageProps) {
  const user = await requireUser();
  if (user.role !== "ADMIN" && user.role !== "PROJECT_MANAGER") {
    redirect("/");
  }

  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, name: true },
  });
  if (!project) notFound();

  const [rules, users] = await Promise.all([
    prisma.automationRule.findMany({
      where: { projectId: id },
      orderBy: { createdAt: "asc" },
    }),
    prisma.user.findMany({
      select: { id: true, name: true, email: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const initialRules: Rule[] = rules.map((r) => ({
    id: r.id,
    name: r.name,
    enabled: r.enabled,
    trigger: r.trigger,
    conditions: (r.conditions as Record<string, string> | null) ?? null,
    action: r.action,
    actionParams: (r.actionParams as Record<string, string> | null) ?? null,
  }));

  return (
    <main className="page-section">
      <div className="shell">
        <div className="section-header fade-up">
          <div>
            <h1 className="page-title">
              {project.name} <span className="gradient-text">automations</span>
            </h1>
            <p className="page-lead">
              When something happens, JobWizard reacts — no clicking required.
            </p>
          </div>
          <Link className="nav-link" href={`/projects/${project.id}/board`}>
            ← Back to board
          </Link>
        </div>

        <AutomationManager
          projectId={project.id}
          initialRules={initialRules}
          users={users}
        />
      </div>
    </main>
  );
}
