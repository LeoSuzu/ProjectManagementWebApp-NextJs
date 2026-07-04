import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json({ error: "Kirjautuminen vaaditaan" }, { status: 401 });
  }

  return NextResponse.json(session.user, { status: 200 });
}
