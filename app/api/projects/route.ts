import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

export async function GET() {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return NextResponse.json(projects, { status: 200 });
}

export async function POST(request: Request) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      description?: string;
      specDocumentLink?: string;
      status?: "PLANNED" | "ACTIVE" | "HALTED" | "COMPLETED";
    };

    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const specDocumentLink = String(body.specDocumentLink ?? "").trim() || null;
    const status = body.status ?? "PLANNED";

    if (!name) {
      return NextResponse.json(
        { error: "Projektin nimellä olisi kiva olla jotain sisältöä." },
        { status: 400 },
      );
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        specDocumentLink,
        status,
        createdById: currentUser.id,
      },
      select: {
        id: true,
        name: true,
        status: true,
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (error) {
    console.error("project create failed", error);
    return NextResponse.json(
      { error: "Projektin tallennus epäonnistui." },
      { status: 500 },
    );
  }
}
