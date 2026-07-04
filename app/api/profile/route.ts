import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

export async function GET() {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const user = await prisma.user.findUnique({
    where: { id: currentUser.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(user, { status: 200 });
}
