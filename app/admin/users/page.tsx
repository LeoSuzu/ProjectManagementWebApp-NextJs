import Link from "next/link";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export default async function AdminUsersPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      _count: {
        select: {
          createdProjects: true,
          managedTeams: true,
          teamMemberships: true,
        },
      },
    },
  });

  return (
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">Hallinta</p>
          <h2>Käyttäjät</h2>
          <p className="muted">Lista, josta admin pääsee avaamaan, muokkaamaan ja poistamaan käyttäjiä.</p>
        </div>

        <Link className="nav-button" href="/admin/users/new">
          Uusi käyttäjä
        </Link>
      </div>

      <div className="project-grid">
        {users.map((user) => (
          <article className="project-card" key={user.id}>
            <p className="status-badge">{user.role}</p>
            <h3>{user.name || "Nimetön käyttäjä"}</h3>
            <p className="muted">{user.email}</p>
            <p className="muted">
              Projektit: {user._count.createdProjects} | Tiimit: {user._count.managedTeams} | Jäsenyydet: {user._count.teamMemberships}
            </p>
            <div className="inline-actions">
              <Link className="nav-link" href={`/admin/users/${user.id}`}>
                Avaa
              </Link>
              <Link className="nav-link" href={`/admin/users/${user.id}/edit`}>
                Muokkaa
              </Link>
            </div>
            <DeleteResourceButton
              confirmText="Poistetaanko tämä käyttäjä varmasti?"
              endpoint={`/api/users/${user.id}`}
              label="Poista"
              redirectTo="/admin/users"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
