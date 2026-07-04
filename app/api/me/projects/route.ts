import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

export async function GET() {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const links = await prisma.projectMember.findMany({
    where: {
      userId: currentUser.id,
    },
    include: {
      project: true,
    },
    orderBy: {
      project: {
        name: "asc",
      },
    },
  });

  return NextResponse.json(links, { status: 200 });
}
