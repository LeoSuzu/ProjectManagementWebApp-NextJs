import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { forbiddenJson, requireUserApi, unauthorizedJson } from "@/lib/session";

type RouteProps = { params: Promise<{ id: string }> };

// GET /api/tasks/[id] – Yksittäisen tehtävän tiedot. Kaikki kirjautuneet voivat lukea.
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
    return NextResponse.json({ error: "Tehtävää ei löytynyt." }, { status: 404 });
  }

  return NextResponse.json(task, { status: 200 });
}

// PATCH /api/tasks/[id] – Päivittää tehtävän. Vain ADMIN tai PROJECT_MANAGER.
export async function PATCH(request: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  // Roolipohjainen käyttöoikeustarkistus – muu kuin admin tai manager saa 403.
  if (currentUser.role !== "ADMIN" && currentUser.role !== "PROJECT_MANAGER") {
    return forbiddenJson();
  }

  const { id } = await params;

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      status?: "TODO" | "IN_PROGRESS" | "DONE";
      projectId?: string;
      assignedToId?: string;
    };

    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const status = body.status ?? "TODO";
    const projectId = String(body.projectId ?? "").trim();
    const assignedToId = body.assignedToId ?? null;

    if (!name) {
      return NextResponse.json(
        { error: "Tehtävän nimellä olisi hyvä olla jotain sisältöä." },
        { status: 400 },
      );
    }

    const existing = await prisma.task.findUnique({ where: { id }, select: { id: true } });
    if (!existing) {
      return NextResponse.json({ error: "Tehtävää ei löytynyt." }, { status: 404 });
    }

    const task = await prisma.task.update({
      where: { id },
      data: { name, description, status, projectId, assignedToId },
      select: { id: true, name: true, status: true },
    });

    return NextResponse.json(task, { status: 200 });
  } catch (error) {
    console.error("task update failed", error);
    return NextResponse.json({ error: "Tehtävän päivitys epäonnistui." }, { status: 500 });
  }
}

// DELETE /api/tasks/[id] – Poistaa tehtävän. Vain ADMIN voi poistaa.
export async function DELETE(_: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  if (currentUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  const existing = await prisma.task.findUnique({ where: { id }, select: { id: true } });
  if (!existing) {
    return NextResponse.json({ error: "Tehtävää ei löytynyt." }, { status: 404 });
  }

  await prisma.task.delete({ where: { id } });

  return NextResponse.json({ ok: true }, { status: 200 });
}
