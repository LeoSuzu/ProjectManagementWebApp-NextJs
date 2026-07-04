import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export default async function AdminHomePage() {
  await requireAdmin();

  const [userCount, projectCount, teamCount, taskCount] = await Promise.all([
    prisma.user.count(),
    prisma.project.count(),
    prisma.team.count(),
    prisma.task.count(),
  ]);

  return (
    <section className="card-grid">
      <article className="card">
        <p className="status-badge">Käyttäjät</p>
        <h2>{userCount}</h2>
        <p className="muted">
          Käyttäjähallinnasta näkee roolit, perustiedot ja voi tehdä CRUD-operaatiot.
        </p>
        <Link className="nav-link" href="/admin/users">
          Avaa käyttäjät
        </Link>
      </article>

      <article className="card">
        <p className="status-badge">Projektit</p>
        <h2>{projectCount}</h2>
        <p className="muted">
          Projekteille löytyy listaus, yksityiskohta, luonti, päivitys ja poisto.
        </p>
        <Link className="nav-link" href="/admin/projects">
          Avaa projektit
        </Link>
      </article>

      <article className="card">
        <p className="status-badge">Tiimit</p>
        <h2>{teamCount}</h2>
        <p className="muted">
          Tiimeille voi vaihtaa managerin, projektin, perustiedot ja tarvittaessa poistaa koko tiimin.
        </p>
        <Link className="nav-link" href="/admin/teams">
          Avaa tiimit
        </Link>
      </article>

      <article className="card">
        <p className="status-badge">Tehtävät</p>
        <h2>{taskCount}</h2>
        <p className="muted">
          Tehtäviä voi luoda, liittää projekteihin, osoittaa vastuuhenkilöille ja seurata tilaa.
        </p>
        <Link className="nav-link" href="/admin/tasks">
          Avaa tehtävät
        </Link>
      </article>
    </section>
  );
}
