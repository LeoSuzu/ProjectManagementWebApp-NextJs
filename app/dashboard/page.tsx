import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import {
  StatusDonut,
  ThroughputChart,
  WorkloadBars,
} from "@/components/dashboard/DashboardCharts";

function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

// Animated overview dashboard: stats, charts, workload, live activity.
export default async function DashboardPage() {
  const user = await requireUser();

  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const [
    projectCount,
    activeProjects,
    taskStatusCounts,
    openUrgent,
    myOpen,
    workloadRaw,
    activity,
    doneRecent,
    createdRecent,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { status: "ACTIVE" } }),
    prisma.task.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.task.count({ where: { priority: "URGENT", status: { not: "DONE" } } }),
    prisma.task.count({ where: { assignedToId: user.id, status: { not: "DONE" } } }),
    prisma.task.groupBy({
      by: ["assignedToId"],
      where: { assignedToId: { not: null }, status: { not: "DONE" } },
      _count: { _all: true },
      orderBy: { _count: { assignedToId: "desc" } },
      take: 8,
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: {
        actor: { select: { name: true, email: true } },
        project: { select: { id: true, name: true } },
      },
    }),
    prisma.task.findMany({
      where: { status: "DONE", updatedAt: { gte: since } },
      select: { updatedAt: true },
    }),
    prisma.task.findMany({
      where: { createdAt: { gte: since } },
      select: { createdAt: true },
    }),
  ]);

  const users = await prisma.user.findMany({
    where: { id: { in: workloadRaw.map((w) => w.assignedToId as string) } },
    select: { id: true, name: true, email: true },
  });
  const userById = new Map(users.map((u) => [u.id, u]));
  const workload = workloadRaw.map((w) => ({
    user: userById.get(w.assignedToId as string) ?? null,
    count: w._count._all,
  }));

  const tasksByStatus = Object.fromEntries(
    taskStatusCounts.map((t) => [t.status, t._count._all]),
  );
  const doneCount = tasksByStatus.DONE ?? 0;
  const totalTasks = Object.values(tasksByStatus).reduce((s, v) => s + v, 0);

  const days: { date: string; done: number; created: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({ date: d.toISOString().slice(0, 10), done: 0, created: 0 });
  }
  const dayIndex = new Map(days.map((d, i) => [d.date, i]));
  for (const t of doneRecent) {
    const idx = dayIndex.get(t.updatedAt.toISOString().slice(0, 10));
    if (idx !== undefined) days[idx].done += 1;
  }
  for (const t of createdRecent) {
    const idx = dayIndex.get(t.createdAt.toISOString().slice(0, 10));
    if (idx !== undefined) days[idx].created += 1;
  }

  return (
    <main className="page-section">
      <div className="shell">
        <div className="fade-up">
          <h1 className="page-title">
            Welcome back{user.name ? `, ${user.name.split(" ")[0]}` : ""}.{" "}
            <span className="gradient-text">Here&apos;s the state of play.</span>
          </h1>
        </div>

        <div className="stat-grid">
          <div className="stat-card fade-up fade-up-1">
            <span className="stat-value">{projectCount}</span>
            <span className="stat-label">Projects ({activeProjects} active)</span>
          </div>
          <div className="stat-card fade-up fade-up-2">
            <span className="stat-value">{totalTasks}</span>
            <span className="stat-label">Tasks total · {doneCount} done</span>
          </div>
          <div className="stat-card fade-up fade-up-3">
            <span className="stat-value">{openUrgent}</span>
            <span className="stat-label">Urgent &amp; open</span>
          </div>
          <div className="stat-card fade-up fade-up-4">
            <span className="stat-value">{myOpen}</span>
            <span className="stat-label">Assigned to you</span>
          </div>
        </div>

        <div className="dash-grid">
          <div className="chart-card fade-up fade-up-2">
            <h3>Throughput — last 14 days</h3>
            <ThroughputChart data={days} />
          </div>
          <div className="chart-card fade-up fade-up-3">
            <h3>Tasks by status</h3>
            <StatusDonut data={tasksByStatus} />
          </div>
        </div>

        <div className="dash-grid">
          <div className="panel fade-up fade-up-3">
            <h3>Recent activity</h3>
            <div className="activity-feed">
              {activity.length === 0 ? (
                <p className="muted">Nothing yet — activity appears as the team works.</p>
              ) : (
                activity.map((a) => (
                  <div key={a.id} className="activity-item">
                    <span className="activity-time">{timeAgo(a.createdAt)}</span>
                    <span>
                      {a.message}
                      {a.project ? (
                        <span className="muted"> · {a.project.name}</span>
                      ) : null}
                      {a.actor ? (
                        <span className="muted">
                          {" "}
                          — {a.actor.name || a.actor.email}
                        </span>
                      ) : null}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="panel fade-up fade-up-4">
            <h3>Open tasks per person</h3>
            <WorkloadBars data={workload} />
          </div>
        </div>
      </div>
    </main>
  );
}
