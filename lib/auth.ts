import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { NextResponse } from "next/server";
import argon2 from "argon2";
import { prisma } from "@/lib/prisma";

// NextAuth v5:n konfiguraatio. `handlers` menee route.ts-tiedostoon,
// `auth` on sessio-helper jota käytetään server-komponenteissa.
export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: {
    // JWT-strategia: sessio tallennetaan selaimeen httpOnly-cookieen, ei palvelintietokantaan.
    // Tämä vähentää tietokantahakujen määrää per pyyntö.
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      name: "Sähköposti ja salasana",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "")
          .trim()
          .toLowerCase();
        const password = String(credentials?.password ?? "");

        if (!email || !password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user?.passwordHash) {
          return null;
        }

        // argon2 on turvallisempi kuin bcrypt – sen muistinkäyttö tekee brute-forcesta hitaampaa.
        const passwordOk = await argon2.verify(user.passwordHash, password);
        if (!passwordOk) {
          return null;
        }

        // Palautetaan vain ne kentät jotka halutaan JWT-tokeniin.
        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    // jwt-callback: lisätään käyttäjän id ja rooli tokeniin heti kirjautumisen jälkeen.
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.name = user.name ?? "";
        token.email = user.email ?? "";
      }

      return token;
    },
    // session-callback: kopioidaan tokenin tiedot sessioon niin että ne ovat saatavilla
    // `auth()`:n kautta server-komponenteissa.
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id);
        session.user.role = token.role as
          | "CUSTOMER"
          | "TRAINEE"
          | "PROJECT_MANAGER"
          | "ADMIN";
        session.user.name = typeof token.name === "string" ? token.name : "";
        session.user.email = typeof token.email === "string" ? token.email : "";
      }

      return session;
    },
    // authorized-callback: middleware-tason reitityssuojaus. Jos käyttäjä ei ole kirjautunut
    // ja yrittää päästä /projects tai /profile -reitteihin, ohjataan login-sivulle.
    // callbackUrl tallennetaan queryyn, jotta kirjautumisen jälkeen palataan oikeaan paikkaan.
    authorized({ auth, request }) {
      const isLoggedIn = Boolean(auth?.user);
      const pathname = request.nextUrl.pathname;

      if (!isLoggedIn && (pathname.startsWith("/projects") || pathname.startsWith("/profile"))) {
        const loginUrl = new URL("/login", request.nextUrl.origin);
        loginUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(loginUrl);
      }

      return true;
    },
  },
});
