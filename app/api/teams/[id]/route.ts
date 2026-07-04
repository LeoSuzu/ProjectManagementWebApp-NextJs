import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenJson,
  requireUserApi,
  unauthorizedJson,
} from "@/lib/session";
import { canManageTeams } from "@/lib/permissions";

type TeamRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, { params }: TeamRouteProps) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const { id } = await params;

  const team = await prisma.team.findUnique({
    where: { id },
    include: {
      manager: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      project: {
        select: {
          id: true,
          name: true,
          status: true,
        },
      },
      members: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
      },
    },
  });

  if (!team) {
    return NextResponse.json({ error: "Tiimiä ei löytynyt." }, { status: 404 });
  }

  return NextResponse.json(team, { status: 200 });
}

export async function PATCH(request: Request, { params }: TeamRouteProps) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  if (currentUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  try {
    const body = (await request.json()) as {
      name?: string;
      motto?: string;
      projectId?: string | null;
      managerId?: string;
    };

    const name = String(body.name ?? "").trim();
    const motto = String(body.motto ?? "").trim() || null;
    const projectId = body.projectId ? String(body.projectId) : null;
    const managerId = String(body.managerId ?? "").trim();

    if (!name || !managerId) {
      return NextResponse.json(
        { error: "Tiimin nimi ja manageri ovat pakollisia." },
        { status: 400 },
      );
    }

    const manager = await prisma.user.findUnique({
      where: { id: managerId },
      select: {
        id: true,
        role: true,
      },
    });

    if (!manager || !canManageTeams(manager.role)) {
      return NextResponse.json(
        { error: "Valitulla managerilla pitää olla projektipäällikön tai adminin rooli." },
        { status: 400 },
      );
    }

    const existingTeam = await prisma.team.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingTeam) {
      return NextResponse.json({ error: "Tiimiä ei löytynyt." }, { status: 404 });
    }

    const team = await prisma.team.update({
      where: { id },
      data: {
        name,
        motto,
        projectId,
        managerId,
      },
      select: {
        id: true,
        name: true,
      },
    });

    return NextResponse.json(team, { status: 200 });
  } catch (error) {
    console.error("team update failed", error);
    return NextResponse.json(
      { error: "Tiimin päivitys epäonnistui." },
      { status: 500 },
    );
  }
}

export async function DELETE(_: Request, { params }: TeamRouteProps) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  if (currentUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  const existingTeam = await prisma.team.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingTeam) {
    return NextResponse.json({ error: "Tiimiä ei löytynyt." }, { status: 404 });
  }

  await prisma.team.delete({
    where: { id },
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
