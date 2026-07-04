import { notFound } from "next/navigation";
import ProjectForm from "@/app/admin/projects/ProjectForm";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

type AdminEditProjectPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminEditProjectPage({
  params,
}: AdminEditProjectPageProps) {
  await requireAdmin();
  const { id } = await params;

  const project = await prisma.project.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      description: true,
      specDocumentLink: true,
      status: true,
    },
  });

  if (!project) {
    notFound();
  }

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Muokkaa projektia</h2>
      <p className="muted">
        Tästä admin pystyy päivittämään projektin perustiedot ilman kikkailua.
      </p>
      <ProjectForm
        initialDescription={project.description ?? ""}
        initialName={project.name}
        initialSpecDocumentLink={project.specDocumentLink ?? ""}
        initialStatus={project.status}
        mode="edit"
        projectId={project.id}
      />
    </section>
  );
}
