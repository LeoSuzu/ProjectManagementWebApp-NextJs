import { notFound } from "next/navigation";
import TeamForm from "@/app/admin/teams/TeamForm";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

type AdminEditTeamPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminEditTeamPage({
  params,
}: AdminEditTeamPageProps) {
  await requireAdmin();
  const { id } = await params;

  const [team, projects, managers] = await Promise.all([
    prisma.team.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        motto: true,
        projectId: true,
        managerId: true,
      },
    }),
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

  if (!team) {
    notFound();
  }

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Muokkaa tiimiä</h2>
      <p className="muted">
        Tästä päivitetään tiimin perustiedot. Jäseniä voit muokata tiimin omalta jäsensivulta.
      </p>
      <TeamForm
        initialManagerId={team.managerId}
        initialMotto={team.motto ?? ""}
        initialName={team.name}
        initialProjectId={team.projectId ?? ""}
        managers={managers}
        mode="edit"
        projects={projects}
        teamId={team.id}
      />
    </section>
  );
}
