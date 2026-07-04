import argon2 from "argon2";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenJson,
  requireUserApi,
  unauthorizedJson,
} from "@/lib/session";

export async function GET() {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  if (currentUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          createdProjects: true,
          managedTeams: true,
          teamMemberships: true,
          projectLinks: true,
        },
      },
    },
  });

  return NextResponse.json(users, { status: 200 });
}

export async function POST(request: Request) {
  const sessionUser = await requireUserApi();

  if (!sessionUser) {
    return unauthorizedJson();
  }

  if (sessionUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";
    };

    const name = String(body.name ?? "").trim() || null;
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const password = String(body.password ?? "");
    const role = body.role ?? "CUSTOMER";

    if (!email || !password) {
      return NextResponse.json(
        { error: "Sähköposti ja salasana ovat pakollisia." },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Salasanassa olisi hyvä olla vähintään 8 merkkiä." },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Tällä sähköpostilla löytyy jo käyttäjä." },
        { status: 409 },
      );
    }

    const passwordHash = await argon2.hash(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error("admin user create failed", error);
    return NextResponse.json(
      { error: "Käyttäjän luonti epäonnistui." },
      { status: 500 },
    );
  }
}
