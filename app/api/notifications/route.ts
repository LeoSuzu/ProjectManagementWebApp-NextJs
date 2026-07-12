import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

// GET /api/notifications – current user's notifications, newest first.
export async function GET() {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const notifications = await prisma.notification.findMany({
    where: { userId: currentUser.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });
  const unread = notifications.filter((n) => !n.readAt).length;

  return NextResponse.json({ notifications, unread }, { status: 200 });
}

// PATCH /api/notifications – mark all (or listed ids) as read.
export async function PATCH(request: Request) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const body = (await request.json().catch(() => ({}))) as { ids?: string[] };

  await prisma.notification.updateMany({
    where: {
      userId: currentUser.id,
      readAt: null,
      ...(Array.isArray(body.ids) && body.ids.length > 0 ? { id: { in: body.ids } } : {}),
    },
    data: { readAt: new Date() },
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
