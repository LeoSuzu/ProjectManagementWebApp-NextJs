import { prisma } from "@/lib/prisma";

export type AppRole = "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";

export function canManageTeams(role: AppRole) {
  return role === "PROJECT_MANAGER" || role === "ADMIN";
}

export function isPrivileged(role: AppRole) {
  return role === "PROJECT_MANAGER" || role === "ADMIN";
}

export async function canViewTeamMembers(teamId: string, userId: string, role: AppRole) {
  if (isPrivileged(role)) {
    return true;
  }

  const membership = await prisma.teamMember.findFirst({
    where: {
      teamId,
      userId,
    },
    select: {
      id: true,
    },
  });

  return Boolean(membership);
}
