import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

// GET /api/me/tasks – Palauttaa vain kirjautuneen käyttäjän omat tehtävät.
// assignedToId suodattaa Prismassa suoraan – ei haeta kaikkia ja filtteroida muistissa.
export async function GET() {
  const currentUser = await requireUserApi();
  if (!currentUser) return unauthorizedJson();

  const tasks = await prisma.task.findMany({
    where: { assignedToId: currentUser.id },
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { id: true, name: true } },
    },
  });

  return NextResponse.json(tasks, { status: 200 });
}
