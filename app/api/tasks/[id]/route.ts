import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenJson, requireUserApi, unauthorizedJson } from "@/lib/session";
import { runAutomations, recordActivity } from "@/lib/automations";
import type { TaskPriority, TaskStatus } from "@/app/generated/prisma/enums";

type RouteProps = { params: Promise<{ id: string }> };

const STATUSES: TaskStatus[] = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

// GET /api/tasks/[id] – single task, any signed-in user.
export async function GET(_: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const { id } = await params;

  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  if (!task) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  return NextResponse.json(task, { status: 200 });
}

// PATCH /api/tasks/[id] – partial update.
// Any signed-in user may move a task on the board (status, order).
// Everything else requires ADMIN or PROJECT_MANAGER.
export async function PATCH(request: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const { id } = await params;

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string | null;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string | null;
      order?: number;
      labels?: string[];
      projectId?: string;
      assignedToId?: string | null;
    };

    const existing = await prisma.task.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        status: true,
        priority: true,
        projectId: true,
        assignedToId: true,
      },
    });
    if (!existing) {
      return NextResponse.json({ error: "Task not found." }, { status: 404 });
    }

    const isPrivileged =
      currentUser.role === "ADMIN" || currentUser.role === "PROJECT_MANAGER";

    const providedKeys = Object.keys(body);
    const boardOnlyKeys = ["status", "order"];
    const touchesBeyondBoard = providedKeys.some((k) => !boardOnlyKeys.includes(k));
    if (touchesBeyondBoard && !isPrivileged) {
      return forbiddenJson();
    }

    const data: Record<string, unknown> = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json({ error: "Task name is required." }, { status: 400 });
      }
      data.name = name;
    }
    if (body.description !== undefined) {
      data.description = body.description ? String(body.description).trim() || null : null;
    }
    if (body.status !== undefined) {
      if (!STATUSES.includes(body.status)) {
        return NextResponse.json({ error: "Invalid status." }, { status: 400 });
      }
      data.status = body.status;
    }
    if (body.priority !== undefined) {
      if (!PRIORITIES.includes(body.priority)) {
        return NextResponse.json({ error: "Invalid priority." }, { status: 400 });
      }
      data.priority = body.priority;
    }
    if (body.dueDate !== undefined) {
      data.dueDate = body.dueDate ? new Date(body.dueDate) : null;
    }
    if (body.order !== undefined && Number.isFinite(body.order)) {
      data.order = body.order;
    }
    if (body.labels !== undefined && Array.isArray(body.labels)) {
      data.labels = body.labels.map((l) => String(l).trim()).filter(Boolean);
    }
    if (body.projectId !== undefined) {
      const projectId = String(body.projectId).trim();
      const project = await prisma.project.findUnique({
        where: { id: projectId },
        select: { id: true },
      });
      if (!project) {
        return NextResponse.json({ error: "Project not found." }, { status: 404 });
      }
      data.projectId = projectId;
    }
    if (body.assignedToId !== undefined) {
      data.assignedToId = body.assignedToId || null;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
    }

    const task = await prisma.task.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        status: true,
        priority: true,
        order: true,
        projectId: true,
        assignedToId: true,
      },
    });

    // Activity + automations
    if (body.status !== undefined && body.status !== existing.status) {
      await recordActivity({
        projectId: task.projectId,
        taskId: task.id,
        actorId: currentUser.id,
        type: "STATUS_CHANGED",
        message: `"${task.name}" moved ${existing.status} → ${task.status}`,
      });
      await runAutomations({
        trigger: "TASK_STATUS_CHANGED",
        actorId: currentUser.id,
        fromStatus: existing.status,
        task,
      });
    }
    if (
      body.assignedToId !== undefined &&
      body.assignedToId !== existing.assignedToId &&
      task.assignedToId
    ) {
      await recordActivity({
        projectId: task.projectId,
        taskId: task.id,
        actorId: currentUser.id,
        type: "ASSIGNED",
        message: `"${task.name}" assigned`,
      });
      await runAutomations({
        trigger: "TASK_ASSIGNED",
        actorId: currentUser.id,
        task,
      });
    }

    return NextResponse.json(task, { status: 200 });
  } catch (error) {
    console.error("task update failed", error);
    return NextResponse.json({ error: "Task update failed." }, { status: 500 });
  }
}

// DELETE /api/tasks/[id] – ADMIN only.
export async function DELETE(_: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  if (currentUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  const existing = await prisma.task.findUnique({
    where: { id },
    select: { id: true, name: true, projectId: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Task not found." }, { status: 404 });
  }

  await prisma.task.delete({ where: { id } });
  await recordActivity({
    projectId: existing.projectId,
    actorId: currentUser.id,
    type: "TASK_DELETED",
    message: `"${existing.name}" deleted`,
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
