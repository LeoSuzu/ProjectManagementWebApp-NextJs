import AdminNav from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/session";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireAdmin();

  return (
    <main className="page-section">
      <div className="shell admin-stack">
        <section className="form-card">
          <p className="status-badge">Hallinta</p>
          <h1 className="page-title">Ylläpito</h1>
          <p className="page-lead">
            Täällä voit hallita käyttäjiä, projekteja ja tiimejä keskitetysti.
          </p>
          <AdminNav />
        </section>
        {children}
      </div>
    </main>
  );
}
