import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageTeams, canViewTeamMembers } from "@/lib/permissions";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

type TeamMembersRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, { params }: TeamMembersRouteProps) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const { id } = await params;
  const allowed = await canViewTeamMembers(id, currentUser.id, currentUser.role);

  if (!allowed) {
    return NextResponse.json({ error: "Tämän tiimin jäsenet eivät kuulu sinulle." }, { status: 403 });
  }

  const team = await prisma.team.findUnique({
    where: { id },
    include: {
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
    },
  });

  if (!team) {
    return NextResponse.json({ error: "Tiimiä ei löytynyt." }, { status: 404 });
  }

  return NextResponse.json(team, { status: 200 });
}

export async function PATCH(request: Request, { params }: TeamMembersRouteProps) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  if (!canManageTeams(currentUser.role)) {
    return NextResponse.json({ error: "Tiimin muokkaus vaatii projektipäällikön oikeudet." }, { status: 403 });
  }

  const { id } = await params;

  try {
    const currentTeam = await prisma.team.findUnique({
      where: { id },
      include: {
        members: {
          select: {
            userId: true,
          },
        },
      },
    });

    if (!currentTeam) {
      return NextResponse.json({ error: "Tiimiä ei löytynyt." }, { status: 404 });
    }

    const body = (await request.json()) as {
      name?: string;
      motto?: string;
      projectId?: string | null;
      memberIds?: string[];
    };

    const name = String(body.name ?? "").trim();
    const motto = String(body.motto ?? "").trim() || null;
    const projectId = body.projectId ? String(body.projectId) : null;
    const memberIds = Array.isArray(body.memberIds)
      ? [...new Set(body.memberIds.map((value) => String(value)))]
      : [];

    if (!name) {
      return NextResponse.json({ error: "Tiimin nimellä pitää olla sisältöä." }, { status: 400 });
    }

    const previousProjectId = currentTeam.projectId;
    const previousMemberIds = currentTeam.members.map(
      (member: { userId: string }) => member.userId,
    );

    await prisma.team.update({
      where: { id },
      data: {
        name,
        motto,
        projectId,
      },
    });

    await prisma.teamMember.deleteMany({
      where: { teamId: id },
    });

    if (memberIds.length > 0) {
      await prisma.teamMember.createMany({
        data: memberIds.map((userId) => ({
          teamId: id,
          userId,
        })),
      });
    }

    if (previousProjectId) {
      await prisma.projectMember.deleteMany({
        where: {
          projectId: previousProjectId,
          userId: {
            in: previousMemberIds,
          },
          role: "TEAM_MEMBER",
        },
      });
    }

    if (projectId) {
      if (memberIds.length > 0) {
        await prisma.projectMember.createMany({
          data: memberIds.map((userId) => ({
            projectId,
            userId,
            role: "TEAM_MEMBER",
          })),
          skipDuplicates: true,
        });
      }
    }

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    console.error("team members update failed", error);
    return NextResponse.json({ error: "Tiimin jäsenten päivitys epäonnistui." }, { status: 500 });
  }
}
