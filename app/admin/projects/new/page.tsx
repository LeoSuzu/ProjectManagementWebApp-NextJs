import ProjectForm from "@/app/admin/projects/ProjectForm";
import { requireAdmin } from "@/lib/session";

export default async function AdminNewProjectPage() {
  await requireAdmin();

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Uusi projekti</h2>
      <p className="muted">
        Tässä admin voi luoda projektin samaan malliin kuin tavallinen lomake, mutta admin-puolelta.
      </p>
      <ProjectForm mode="create" />
    </section>
  );
}
