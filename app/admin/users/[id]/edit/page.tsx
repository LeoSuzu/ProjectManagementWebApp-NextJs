import { notFound } from "next/navigation";
import UserForm from "@/app/admin/users/UserForm";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";

type AdminEditUserPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AdminEditUserPage({
  params,
}: AdminEditUserPageProps) {
  await requireAdmin();
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <section className="form-card">
      <p className="status-badge">Hallinta</p>
      <h2>Muokkaa käyttäjää</h2>
      <p className="muted">
        Vanha salasana saa jäädä rauhaan, jos jätät uuden salasanan kentän tyhjäksi.
      </p>
      <UserForm
        initialEmail={user.email}
        initialName={user.name ?? ""}
        initialRole={user.role}
        mode="edit"
        userId={user.id}
      />
    </section>
  );
}
