import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageTeams } from "@/lib/permissions";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

export async function GET() {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const teams = await prisma.team.findMany({
    orderBy: { createdAt: "desc" },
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
      _count: {
        select: {
          members: true,
        },
      },
    },
  });

  return NextResponse.json(teams, { status: 200 });
}

export async function POST(request: Request) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  if (!canManageTeams(currentUser.role)) {
    return NextResponse.json({ error: "Tiimien luonti vaatii projektipäällikön oikeudet." }, { status: 403 });
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      motto?: string;
      projectId?: string | null;
      memberIds?: string[];
      managerId?: string;
    };

    const name = String(body.name ?? "").trim();
    const motto = String(body.motto ?? "").trim() || null;
    const projectId = body.projectId ? String(body.projectId) : null;
    const memberIds = Array.isArray(body.memberIds) ? body.memberIds : [];
    const requestedManagerId = body.managerId ? String(body.managerId) : null;

    if (!name) {
      return NextResponse.json({ error: "Tiimin nimellä pitäisi olla jotain sisältöä." }, { status: 400 });
    }

    let managerId = currentUser.id;

    // Admin saa valita managerin, muuten mennään nykyisellä käyttäjällä.
    if (currentUser.role === "ADMIN" && requestedManagerId) {
      const manager = await prisma.user.findUnique({
        where: { id: requestedManagerId },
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

      managerId = manager.id;
    }

    const team = await prisma.team.create({
      data: {
        name,
        motto,
        managerId,
        projectId,
      },
      select: {
        id: true,
      },
    });

    if (memberIds.length > 0) {
      await prisma.teamMember.createMany({
        data: memberIds.map((userId) => ({
          teamId: team.id,
          userId,
        })),
        skipDuplicates: true,
      });
    }

    return NextResponse.json(team, { status: 201 });
  } catch (error) {
    console.error("team create failed", error);
    return NextResponse.json({ error: "Tiimin luonti epäonnistui." }, { status: 500 });
  }
}
