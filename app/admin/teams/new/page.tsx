import TeamForm from "@/app/admin/teams/TeamForm";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

export default async function AdminNewTeamPage() {
  await requireAdmin();

  const [projects, managers] = await Promise.all([
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
      },
    }),
    prisma.user.findMany({
      where: {
        role: {
          in: ["PROJECT_MANAGER", "ADMIN"],
        },
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    }),
  ]);

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Uusi tiimi</h2>
      <p className="muted">
        Tiimille valitaan nimi, motto, manageri ja halutessa liitetty projekti.
      </p>
      <TeamForm managers={managers} mode="create" projects={projects} />
    </section>
  );
}
