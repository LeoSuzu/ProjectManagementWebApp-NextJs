import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenJson, requireUserApi, unauthorizedJson } from "@/lib/session";
import type {
  AutomationAction,
  AutomationTrigger,
} from "@/app/generated/prisma/enums";
import type { Prisma } from "@/app/generated/prisma/client";

type RouteProps = { params: Promise<{ id: string }> };

const TRIGGERS: AutomationTrigger[] = [
  "TASK_CREATED",
  "TASK_STATUS_CHANGED",
  "TASK_ASSIGNED",
];
const ACTIONS: AutomationAction[] = [
  "SET_STATUS",
  "SET_PRIORITY",
  "ASSIGN_TO_USER",
  "NOTIFY_ASSIGNEE",
  "NOTIFY_USER",
];

// GET /api/projects/[id]/automations – rules for a project.
export async function GET(_: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const { id } = await params;
  const rules = await prisma.automationRule.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(rules, { status: 200 });
}

// POST /api/projects/[id]/automations – create rule. ADMIN / PROJECT_MANAGER.
export async function POST(request: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();
  if (currentUser.role !== "ADMIN" && currentUser.role !== "PROJECT_MANAGER") {
    return forbiddenJson();
  }

  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      trigger?: AutomationTrigger;
      conditions?: Record<string, unknown> | null;
      action?: AutomationAction;
      actionParams?: Record<string, unknown> | null;
      enabled?: boolean;
    };

    const name = String(body.name ?? "").trim();
    if (!name) {
      return NextResponse.json({ error: "Rule name is required." }, { status: 400 });
    }
    if (!body.trigger || !TRIGGERS.includes(body.trigger)) {
      return NextResponse.json({ error: "Invalid trigger." }, { status: 400 });
    }
    if (!body.action || !ACTIONS.includes(body.action)) {
      return NextResponse.json({ error: "Invalid action." }, { status: 400 });
    }

    const rule = await prisma.automationRule.create({
      data: {
        projectId: id,
        name,
        trigger: body.trigger,
        action: body.action,
        conditions: (body.conditions ?? undefined) as Prisma.InputJsonValue | undefined,
        actionParams: (body.actionParams ?? undefined) as Prisma.InputJsonValue | undefined,
        enabled: body.enabled ?? true,
      },
    });

    return NextResponse.json(rule, { status: 201 });
  } catch (error) {
    console.error("automation create failed", error);
    return NextResponse.json({ error: "Rule creation failed." }, { status: 500 });
  }
}
