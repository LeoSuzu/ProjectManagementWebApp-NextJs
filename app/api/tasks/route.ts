import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";
import { runAutomations, recordActivity } from "@/lib/automations";
import type { TaskPriority, TaskStatus } from "@/app/generated/prisma/enums";

const STATUSES: TaskStatus[] = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

// GET /api/tasks – all tasks with project + assignee, any signed-in user.
export async function GET() {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const tasks = await prisma.task.findMany({
    orderBy: [{ status: "asc" }, { order: "asc" }, { createdAt: "desc" }],
    include: {
      project: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(tasks, { status: 200 });
}

// POST /api/tasks – create a task.
export async function POST(request: Request) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string | null;
      labels?: string[];
      projectId?: string;
      assignedToId?: string;
    };

    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const status = body.status && STATUSES.includes(body.status) ? body.status : "TODO";
    const priority =
      body.priority && PRIORITIES.includes(body.priority) ? body.priority : "MEDIUM";
    const dueDate = body.dueDate ? new Date(body.dueDate) : null;
    const labels = Array.isArray(body.labels)
      ? body.labels.map((l) => String(l).trim()).filter(Boolean)
      : [];
    const projectId = String(body.projectId ?? "").trim();
    const assignedToId = body.assignedToId || null;

    if (!name) {
      return NextResponse.json({ error: "Task name is required." }, { status: 400 });
    }
    if (!projectId) {
      return NextResponse.json(
        { error: "Task must belong to a project." },
        { status: 400 },
      );
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });
    if (!project) {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }

    // Place new task at the end of its column.
    const last = await prisma.task.findFirst({
      where: { projectId, status },
      orderBy: { order: "desc" },
      select: { order: true },
    });
    const order = (last?.order ?? 0) + 1000;

    const task = await prisma.task.create({
      data: { name, description, status, priority, dueDate, labels, projectId, assignedToId, order },
      select: {
        id: true,
        name: true,
        status: true,
        priority: true,
        projectId: true,
        assignedToId: true,
      },
    });

    await recordActivity({
      projectId,
      taskId: task.id,
      actorId: currentUser.id,
      type: "TASK_CREATED",
      message: `"${task.name}" created`,
    });
    await runAutomations({
      trigger: "TASK_CREATED",
      actorId: currentUser.id,
      task,
    });
    if (assignedToId) {
      await runAutomations({
        trigger: "TASK_ASSIGNED",
        actorId: currentUser.id,
        task,
      });
    }

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("task create failed", error);
    return NextResponse.json({ error: "Task creation failed." }, { status: 500 });
  }
}
