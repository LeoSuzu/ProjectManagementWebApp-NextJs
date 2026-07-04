import argon2 from "argon2";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  forbiddenJson,
  requireUserApi,
  unauthorizedJson,
} from "@/lib/session";

type UserRouteProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_: Request, { params }: UserRouteProps) {
  const sessionUser = await requireUserApi();

  if (!sessionUser) {
    return unauthorizedJson();
  }

  if (sessionUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      createdProjects: {
        select: {
          id: true,
          name: true,
          status: true,
        },
        orderBy: { createdAt: "desc" },
      },
      managedTeams: {
        select: {
          id: true,
          name: true,
        },
        orderBy: { createdAt: "desc" },
      },
      teamMemberships: {
        select: {
          id: true,
          team: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
      projectLinks: {
        select: {
          id: true,
          role: true,
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Käyttäjää ei löytynyt." }, { status: 404 });
  }

  return NextResponse.json(user, { status: 200 });
}

export async function PATCH(request: Request, { params }: UserRouteProps) {
  const sessionUser = await requireUserApi();

  if (!sessionUser) {
    return unauthorizedJson();
  }

  if (sessionUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      role?: "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";
    };

    const email = String(body.email ?? "")
      .trim()
      .toLowerCase();
    const name = String(body.name ?? "").trim() || null;
    const password = String(body.password ?? "");
    const role = body.role ?? "CUSTOMER";

    if (!email) {
      return NextResponse.json(
        { error: "Sähköposti on pakollinen." },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
      },
    });

    if (!existingUser) {
      return NextResponse.json({ error: "Käyttäjää ei löytynyt." }, { status: 404 });
    }

    const emailOwner = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (emailOwner && emailOwner.id !== id) {
      return NextResponse.json(
        { error: "Tällä sähköpostilla löytyy jo toinen käyttäjä." },
        { status: 409 },
      );
    }

    const data: {
      name: string | null;
      email: string;
      role: "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";
      passwordHash?: string;
    } = {
      name,
      email,
      role,
    };

    // Salasana päivitetään vain jos kenttään oikeasti kirjoitetaan jotain.
    if (password) {
      if (password.length < 8) {
        return NextResponse.json(
          { error: "Uuden salasanan pitää olla vähintään 8 merkkiä pitkä." },
          { status: 400 },
        );
      }

      data.passwordHash = await argon2.hash(password);
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return NextResponse.json(user, { status: 200 });
  } catch (error) {
    console.error("admin user update failed", error);
    return NextResponse.json(
      { error: "Käyttäjän päivitys epäonnistui." },
      { status: 500 },
    );
  }
}

export async function DELETE(_: Request, { params }: UserRouteProps) {
  const sessionUser = await requireUserApi();

  if (!sessionUser) {
    return unauthorizedJson();
  }

  if (sessionUser.role !== "ADMIN") {
    return forbiddenJson();
  }

  const { id } = await params;

  if (sessionUser.id === id) {
    return NextResponse.json(
      { error: "Omaa admin-käyttäjää ei kannata poistaa kesken session." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      _count: {
        select: {
          managedTeams: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "Käyttäjää ei löytynyt." }, { status: 404 });
  }

  if (user._count.managedTeams > 0) {
    return NextResponse.json(
      { error: "Poista tai siirrä ensin käyttäjän hallinnoimat tiimit." },
      { status: 409 },
    );
  }

  await prisma.user.delete({
    where: { id },
  });

  return NextResponse.json({ ok: true }, { status: 200 });
}
