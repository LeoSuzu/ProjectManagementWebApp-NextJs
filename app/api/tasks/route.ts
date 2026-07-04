import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

// GET /api/tasks – Kaikki tehtävät, kirjautuminen vaaditaan.
// Sisältää projektin ja vastuuhenkilön tiedot yhdellä kyselyllä (include).
export async function GET() {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const tasks = await prisma.task.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      project: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json(tasks, { status: 200 });
}

// POST /api/tasks – Luo uusi tehtävä. Kaikki kirjautuneet voivat luoda,
// mutta käytännössä lomake on vain ADMIN- ja PROJECT_MANAGER-rooleilla.
export async function POST(request: Request) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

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
    const assignedToId = body.assignedToId || null;

    // Server-side validaatio – client validoi jo, mutta API:a voi kutsua suoraan.
    if (!name) {
      return NextResponse.json(
        { error: "Tehtävän nimellä olisi kiva olla jotain sisältöä." },
        { status: 400 },
      );
    }

    if (!projectId) {
      return NextResponse.json(
        { error: "Tehtävä täytyy liittää johonkin projektiin." },
        { status: 400 },
      );
    }

    // Tarkistetaan että projekti todella on olemassa ennen tehtävän luontia.
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });

    if (!project) {
      return NextResponse.json({ error: "Projektia ei löytynyt." }, { status: 404 });
    }

    const task = await prisma.task.create({
      data: { name, description, status, projectId, assignedToId },
      select: { id: true, name: true, status: true },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("task create failed", error);
    return NextResponse.json({ error: "Tehtävän tallennus epäonnistui." }, { status: 500 });
  }
}
