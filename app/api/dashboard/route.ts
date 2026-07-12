import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

// GET /api/dashboard – aggregate stats for the dashboard.
export async function GET() {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const [
    projectCounts,
    taskStatusCounts,
    taskPriorityCounts,
    workloadRaw,
    recentActivity,
    doneRecent,
    createdRecent,
  ] = await Promise.all([
    prisma.project.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.task.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.task.groupBy({ by: ["priority"], _count: { _all: true } }),
    prisma.task.groupBy({
      by: ["assignedToId"],
      where: { assignedToId: { not: null }, status: { not: "DONE" } },
      _count: { _all: true },
      orderBy: { _count: { assignedToId: "desc" } },
      take: 8,
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        actor: { select: { id: true, name: true, email: true } },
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

  // 14-day throughput series (tasks completed vs created per day).
  const days: { date: string; done: number; created: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push({ date: d.toISOString().slice(0, 10), done: 0, created: 0 });
  }
  const dayIndex = new Map(days.map((d, i) => [d.date, i]));
  for (const t of doneRecent) {
    const key = t.updatedAt.toISOString().slice(0, 10);
    const idx = dayIndex.get(key);
    if (idx !== undefined) days[idx].done += 1;
  }
  for (const t of createdRecent) {
    const key = t.createdAt.toISOString().slice(0, 10);
    const idx = dayIndex.get(key);
    if (idx !== undefined) days[idx].created += 1;
  }

  return NextResponse.json(
    {
      projects: Object.fromEntries(
        projectCounts.map((p) => [p.status, p._count._all]),
      ),
      tasksByStatus: Object.fromEntries(
        taskStatusCounts.map((t) => [t.status, t._count._all]),
      ),
      tasksByPriority: Object.fromEntries(
        taskPriorityCounts.map((t) => [t.priority, t._count._all]),
      ),
      workload,
      throughput: days,
      activity: recentActivity,
    },
    { status: 200 },
  );
}
