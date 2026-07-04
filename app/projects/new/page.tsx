"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [specDocumentLink, setSpecDocumentLink] = useState("");
  const [status, setStatus] = useState("PLANNED");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        description,
        specDocumentLink,
        status,
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { error?: string; id?: string }
      | null;

    setLoading(false);

    if (!response.ok || !data?.id) {
      setError(data?.error ?? "Projektin luonti epäonnistui.");
      return;
    }

    router.push(`/projects/${data.id}`);
    router.refresh();
  }

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card" style={{ maxWidth: 760, margin: "0 auto" }}>
          <p className="status-badge">Uusi projekti</p>
          <h1 className="page-title">Luo uusi projekti</h1>
          <p className="page-lead">
            Anna projektille nimi, kuvaus ja tila. Halutessasi voit lisätä myös
            linkin tarkempaan määrittelyyn tai muuhun taustamateriaaliin.
          </p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="name">Projektin nimi</label>
              <input
                id="name"
                onChange={(event) => setName(event.target.value)}
                value={name}
              />
            </div>

            <div className="form-field">
              <label htmlFor="description">Kuvaus</label>
              <textarea
                id="description"
                onChange={(event) => setDescription(event.target.value)}
                value={description}
              />
            </div>

            <div className="form-field">
              <label htmlFor="specDocumentLink">Lisätietolinkki</label>
              <input
                id="specDocumentLink"
                onChange={(event) => setSpecDocumentLink(event.target.value)}
                value={specDocumentLink}
              />
            </div>

            <div className="form-field">
              <label htmlFor="status">Status</label>
              <select
                id="status"
                onChange={(event) => setStatus(event.target.value)}
                value={status}
              >
                <option value="PLANNED">PLANNED</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="HALTED">HALTED</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>

            {error ? <p className="error-text">{error}</p> : null}

            <button className="nav-button" disabled={loading} type="submit">
              {loading ? "Tallennetaan..." : "Tallenna projekti"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
