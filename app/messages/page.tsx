import MessageComposer from "@/app/messages/MessageComposer";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export default async function MessagesPage() {
  const currentUser = await requireUser();

  const [messages, recipients] = await Promise.all([
    prisma.message.findMany({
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
    }),
    prisma.user.findMany({
      where: {
        id: {
          not: currentUser.id,
        },
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    }),
  ]);

  return (
    <main className="page-section">
      <div className="shell message-layout">
        <section className="form-card">
          <p className="status-badge">Viestit</p>
          <h1 className="page-title">Viestikeskus</h1>
          <p className="page-lead">
            Täältä voit lähettää viestejä muille käyttäjille ja seurata omaa viestihistoriaasi.
          </p>
          <MessageComposer recipients={recipients} />
        </section>

        <section className="form-card">
          <p className="status-badge">Saapuneet ja lähetetyt</p>
          <h2>Viestit</h2>
          <div className="message-list">
            {messages.map((message) => {
              const incoming = message.recipientId === currentUser.id;

              return (
                <article className="message-card" key={message.id}>
                  <div className="message-meta">
                    <span className="status-badge">{message.visibility}</span>
                    <span className="muted">
                      {incoming ? "Saapunut" : "Lähetetty"} {message.createdAt.toLocaleString("fi-FI")}
                    </span>
                  </div>
                  <h3>
                    {incoming ? "Lähettäjä" : "Vastaanottaja"}:{" "}
                    {incoming
                      ? message.author.name || message.author.email
                      : message.recipient.name || message.recipient.email}
                  </h3>
                  <p className="muted">
                    {incoming
                      ? `${message.author.email} (${message.author.role})`
                      : `${message.recipient.email} (${message.recipient.role})`}
                  </p>
                  <p>{message.text}</p>
                </article>
              );
            })}

            {messages.length === 0 ? (
              <article className="message-card">
                <h3>Ei viestejä vielä</h3>
                <p className="muted">
                  Kun lähetät tai vastaanotat ensimmäisen viestin, se ilmestyy tänne.
                </p>
              </article>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
}
