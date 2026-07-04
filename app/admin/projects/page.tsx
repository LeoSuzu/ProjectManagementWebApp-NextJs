import Link from "next/link";
import DeleteResourceButton from "@/components/admin/DeleteResourceButton";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export default async function AdminProjectsPage() {
  await requireAdmin();

  const projects = await prisma.project.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      _count: {
        select: {
          teams: true,
          members: true,
        },
      },
    },
  });

  return (
    <section className="form-card">
      <div className="section-header">
        <div>
          <p className="status-badge">Hallinta</p>
          <h2>Projektit</h2>
          <p className="muted">Tässä näkymässä voit tarkastella, muokata ja poistaa projekteja.</p>
        </div>

        <Link className="nav-button" href="/admin/projects/new">
          Uusi projekti
        </Link>
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <article className="project-card" key={project.id}>
            <p className="status-badge">{project.status}</p>
            <h3>{project.name}</h3>
            <p className="muted">{project.description || "Kuvaus puuttuu vielä."}</p>
            <p className="muted">
              Luoja: {project.createdBy?.name || project.createdBy?.email || "Tuntematon"}
            </p>
            <p className="muted">
              Tiimejä: {project._count.teams} | Jäseniä: {project._count.members}
            </p>
            <div className="inline-actions">
              <Link className="nav-link" href={`/admin/projects/${project.id}`}>
                Avaa
              </Link>
              <Link className="nav-link" href={`/admin/projects/${project.id}/edit`}>
                Muokkaa
              </Link>
            </div>
            <DeleteResourceButton
              confirmText="Poistetaanko tämä projekti varmasti?"
              endpoint={`/api/projects/${project.id}`}
              label="Poista"
              redirectTo="/admin/projects"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
