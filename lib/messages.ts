import { prisma } from "@/lib/prisma";
import type { AppRole } from "@/lib/permissions";

export type MessageVisibility = "PUBLIC" | "MEMBERS";

export async function canUseMembersVisibility(
  senderId: string,
  recipientId: string,
  senderRole: AppRole,
) {
  if (senderRole === "ADMIN") {
    return true;
  }

  if (senderId === recipientId) {
    return true;
  }

  const [sharedProject, sharedTeam, recipientRecord] = await Promise.all([
    prisma.projectMember.findFirst({
      where: {
        userId: senderId,
        project: {
          members: {
            some: {
              userId: recipientId,
            },
          },
        },
      },
      select: { id: true },
    }),
    prisma.teamMember.findFirst({
      where: {
        userId: senderId,
        team: {
          members: {
            some: {
              userId: recipientId,
            },
          },
        },
      },
      select: { id: true },
    }),
    prisma.user.findUnique({
      where: { id: recipientId },
      select: {
        id: true,
        role: true,
      },
    }),
  ]);

  if (!recipientRecord) {
    return false;
  }

  if (senderRole === "PROJECT_MANAGER" && recipientRecord.role === "TRAINEE") {
    return true;
  }

  return Boolean(sharedProject || sharedTeam);
}
