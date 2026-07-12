import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenJson, requireUserApi, unauthorizedJson } from "@/lib/session";

type RouteProps = { params: Promise<{ id: string }> };

function privileged(role: string) {
  return role === "ADMIN" || role === "PROJECT_MANAGER";
}

// PATCH /api/automations/[id] – toggle / edit rule. ADMIN / PROJECT_MANAGER.
export async function PATCH(request: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();
  if (!privileged(currentUser.role)) return forbiddenJson();

  const { id } = await params;

  const existing = await prisma.automationRule.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Rule not found." }, { status: 404 });
  }

  const body = (await request.json()) as {
    name?: string;
    enabled?: boolean;
    conditions?: Record<string, unknown> | null;
    actionParams?: Record<string, unknown> | null;
  };

  const data: Record<string, unknown> = {};
  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (!name) {
      return NextResponse.json({ error: "Rule name is required." }, { status: 400 });
    }
    data.name = name;
  }
  if (body.enabled !== undefined) data.enabled = Boolean(body.enabled);
  if (body.conditions !== undefined) data.conditions = body.conditions ?? undefined;
  if (body.actionParams !== undefined) data.actionParams = body.actionParams ?? undefined;

  const rule = await prisma.automationRule.update({ where: { id }, data });
  return NextResponse.json(rule, { status: 200 });
}

// DELETE /api/automations/[id] – ADMIN / PROJECT_MANAGER.
export async function DELETE(_: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();
  if (!privileged(currentUser.role)) return forbiddenJson();

  const { id } = await params;

  const existing = await prisma.automationRule.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Rule not found." }, { status: 404 });
  }

  await prisma.automationRule.delete({ where: { id } });
  return NextResponse.json({ ok: true }, { status: 200 });
}
