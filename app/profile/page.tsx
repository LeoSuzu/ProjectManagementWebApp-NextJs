import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import Link from "next/link";

export default async function ProfilePage() {
  const currentUser = await requireUser();

  const user = await prisma.user.findUnique({
    where: { id: currentUser.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
    },
  });

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <p className="status-badge">Profiili</p>
          <h1 className="page-title">Oma profiili</h1>
          <p className="page-lead">
            Täältä näet omat perustietosi, roolisi järjestelmässä ja pääset
            helposti omiin projekteihisi.
          </p>

          <div className="detail-list">
            <div className="detail-row">
              <strong>Nimi</strong>
              <span>{user?.name ?? "Ei annettu vielä"}</span>
            </div>
            <div className="detail-row">
              <strong>Sähköposti</strong>
              <span>{user?.email}</span>
            </div>
            <div className="detail-row">
              <strong>Rooli</strong>
              <span>{user?.role}</span>
            </div>
            <div className="detail-row">
              <strong>Luotu</strong>
              <span>{user?.createdAt.toLocaleString("fi-FI")}</span>
            </div>
          </div>

          <div className="nav-links" style={{ justifyContent: "flex-start", marginTop: 20 }}>
            <Link className="nav-link" href="/messages">
              Avaa viestit
            </Link>
            <Link className="nav-link" href="/profile/projects">
              Katso omat projektit
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
