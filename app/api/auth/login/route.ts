import { NextResponse } from "next/server";
import { AuthError } from "next-auth";
import { signIn } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Sähköposti ja salasana ovat pakolliset." },
        { status: 400 },
      );
    }

    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: "Virheelliset kirjautumistiedot." },
        { status: 401 },
      );
    }

    console.error("login failed", error);
    return NextResponse.json(
      { error: "Palvelin kompastui kirjautumisessa." },
      { status: 500 },
    );
  }
}
