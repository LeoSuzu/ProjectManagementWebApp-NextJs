import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// requireUser: käytä tätä server-komponenteissa. Ohjaa /login-sivulle jos käyttäjä ei ole kirjautunut.
// Hakee käyttäjän tietokannasta session ID:llä – jos tiliä ei enää löydy, ohjataan ulos.
export async function requireUser() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  // Sessiossa voi olla vanhentunut käyttäjä-ID jos tili on poistettu kirjautumisen jälkeen.
  if (!user) {
    redirect("/login");
  }

  return user;
}

// requireUserApi: API-reiteille. Palauttaa null jos ei kirjautunut – ei ohjaa,
// koska API-reitit palauttavat JSON-vastaukset, ei HTML-uudelleenohjausta.
export async function requireUserApi() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    return null;
  }

  return user;
}

// requireAdmin: server-komponenteille joihin vain ADMIN pääsee.
// Ohjaa etusivulle jos rooli on jotain muuta.
export async function requireAdmin() {
  const user = await requireUser();

  if (user.role !== "ADMIN") {
    redirect("/");
  }

  return user;
}

// requireAdminApi: API-versio admin-tarkistuksesta. Palauttaa null jos ei ole ADMIN.
export async function requireAdminApi() {
  const user = await requireUserApi();

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return user;
}

// Vakiomuotoiset JSON-vastaukset API-reiteille virhetilanteissa.
export function unauthorizedJson() {
  return NextResponse.json({ error: "Kirjautuminen vaaditaan" }, { status: 401 });
}

export function forbiddenJson() {
  return NextResponse.json({ error: "Tämä näkymä kuuluu vain adminille." }, { status: 403 });
}
