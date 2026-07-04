"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    setLoading(false);

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | null;
      setError(data?.error ?? "Rekisteröinti epäonnistui.");
      return;
    }

    router.push("/login");
    router.refresh();
  }

  return (
    <main className="page-section">
      <div className="shell">
        <section className="form-card" style={{ maxWidth: 640, margin: "0 auto" }}>
          <h1 className="page-title">Rekisteröidy</h1>
          <p className="page-lead">
            Roolia ei valita suoraan lomakkeelta, koska se olisi ihan liian helppo
            tapa ampua itseään jalkaan. Taustalla uusi käyttäjä saa oletuksena
            CUSTOMER-roolin.
          </p>

          <form className="form-stack" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="name">Nimi</label>
              <input
                id="name"
                onChange={(event) => setName(event.target.value)}
                value={name}
              />
            </div>

            <div className="form-field">
              <label htmlFor="email">Sähköposti</label>
              <input
                autoComplete="email"
                id="email"
                onChange={(event) => setEmail(event.target.value)}
                type="email"
                value={email}
              />
            </div>

            <div className="form-field">
              <label htmlFor="password">Salasana</label>
              <input
                autoComplete="new-password"
                id="password"
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                value={password}
              />
            </div>

            {error ? <p className="error-text">{error}</p> : null}

            <button className="nav-button" disabled={loading} type="submit">
              {loading ? "Luodaan tunnusta..." : "Luo tunnus"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
