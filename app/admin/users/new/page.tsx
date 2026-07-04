import UserForm from "@/app/admin/users/UserForm";
import { requireAdmin } from "@/lib/session";

export default async function AdminNewUserPage() {
  await requireAdmin();

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Uusi käyttäjä</h2>
      <p className="muted">
        Tästä admin voi luoda käyttäjän suoraan valitulla roolilla.
      </p>
      <UserForm mode="create" />
    </section>
  );
}
