import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { canManageTeams } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import TeamMembersEditForm from "@/app/teams/[id]/members/edit/TeamMembersEditForm";

type TeamMembersEditPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TeamMembersEditPage({
  params,
}: TeamMembersEditPageProps) {
  const currentUser = await requireUser();
  const { id } = await params;

  if (!canManageTeams(currentUser.role)) {
    redirect(`/teams/${id}/members`);
  }

  const [team, users, projects] = await Promise.all([
    prisma.team.findUnique({
      where: { id },
      include: {
        members: {
          select: {
            userId: true,
          },
        },
      },
    }),
    prisma.user.findMany({
      where: {
        role: "TRAINEE",
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    }),
    prisma.project.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
      },
    }),
  ]);

  if (!team) {
    notFound();
  }

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card">
          <h1 className="page-title">Muokkaa tiimin jäseniä</h1>
          <p className="page-lead">
            Tällä sivulla projektipäällikkö tai admin voi vaihtaa tiimin jäseniä
            ja samalla liittää tiimin projektiin.
          </p>

          <TeamMembersEditForm
            initialMotto={team.motto || ""}
            initialName={team.name}
            initialProjectId={team.projectId || ""}
            projects={projects}
            selectedUserIds={team.members.map(
              (member: { userId: string }) => member.userId,
            )}
            teamId={team.id}
            users={users}
          />
        </section>
      </div>
    </main>
  );
}
