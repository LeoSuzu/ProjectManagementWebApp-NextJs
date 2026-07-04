import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenJson,
  requireUserApi,
  unauthorizedJson,
} from "@/lib/session";

type RouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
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

  if (!project) {
    return NextResponse.json({ error: "Projektia ei löytynyt." }, { status: 404 });
  }

  return NextResponse.json(project, { status: 200 });
}

export async function PATCH(request: Request, { params }: RouteProps) {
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
        { error: "Projektin nimellä olisi hyvä olla jotain sisältöä." },
        { status: 400 },
      );
    }

    const existingProject = await prisma.project.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existingProject) {
      return NextResponse.json({ error: "Projektia ei löytynyt." }, { status: 404 });
    }

    const project = await prisma.project.update({
      where: { id },
      data: {
        name,
        description,
        specDocumentLink,
        status,
      },
      select: {
        id: true,
        name: true,
        status: true,
      },
    });

    return NextResponse.json(project, { status: 200 });
  } catch (error) {
    console.error("project update failed", error);
    return NextResponse.json(
      { error: "Projektin päivitys epäonnistui." },
      { status: 500 },
    );
  }
}

export async function DELETE(_: Request, { params }: RouteProps) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  if (currentUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  const existingProject = await prisma.project.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingProject) {
    return NextResponse.json({ error: "Projektia ei löytynyt." }, { status: 404 });
  }

  await prisma.project.delete({
    where: { id },
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
