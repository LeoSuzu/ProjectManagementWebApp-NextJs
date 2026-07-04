import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canUseMembersVisibility } from "@/lib/messages";
import { requireUserApi, unauthorizedJson } from "@/lib/session";

export async function GET() {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  const messages = await prisma.message.findMany({
    where: {
      OR: [
        { authorId: currentUser.id },
        { recipientId: currentUser.id },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      author: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
      recipient: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
        },
      },
    },
  });

  return NextResponse.json(messages, { status: 200 });
}

export async function POST(request: Request) {
  const currentUser = await requireUserApi();

  if (!currentUser) {
    return unauthorizedJson();
  }

  try {
    const body = (await request.json()) as {
      text?: string;
      recipientId?: string;
      visibility?: "PUBLIC" | "MEMBERS";
    };

    const text = String(body.text ?? "").trim();
    const recipientId = String(body.recipientId ?? "").trim();
    const visibility = body.visibility ?? "PUBLIC";

    if (!text || !recipientId) {
      return NextResponse.json(
        { error: "Viestissä pitää olla sisältö ja vastaanottaja." },
        { status: 400 },
      );
    }

    if (recipientId === currentUser.id) {
      return NextResponse.json(
        { error: "Itselle viestittely onnistuu ilman sovellustakin." },
        { status: 400 },
      );
    }

    const recipient = await prisma.user.findUnique({
      where: { id: recipientId },
      select: {
        id: true,
      },
    });

    if (!recipient) {
      return NextResponse.json(
        { error: "Vastaanottajaa ei löytynyt." },
        { status: 404 },
      );
    }

    if (visibility === "MEMBERS") {
      const allowed = await canUseMembersVisibility(
        currentUser.id,
        recipientId,
        currentUser.role,
      );

      if (!allowed) {
        return NextResponse.json(
          { error: "Sisäinen viesti vaatii yhteyden samaan projektiin tai tiimiin." },
          { status: 403 },
        );
      }
    }

    const message = await prisma.message.create({
      data: {
        text,
        recipientId,
        authorId: currentUser.id,
        visibility,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        recipient: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("message create failed", error);
    return NextResponse.json(
      { error: "Viestin lähetys epäonnistui." },
      { status: 500 },
    );
  }
}
