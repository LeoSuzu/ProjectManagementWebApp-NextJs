"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type UserRole = "CUSTOMER" | "TRAINEE" | "PROJECT_MANAGER" | "ADMIN";

type UserFormProps = {
  mode: "create" | "edit";
  userId?: string;
  initialName?: string;
  initialEmail?: string;
  initialRole?: UserRole;
};

const roleOptions: UserRole[] = ["CUSTOMER", "TRAINEE", "PROJECT_MANAGER", "ADMIN"];

export default function UserForm({
  mode,
  userId,
  initialName = "",
  initialEmail = "",
  initialRole = "CUSTOMER",
}: UserFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [role, setRole] = useState<UserRole>(initialRole);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const endpoint = mode === "create" ? "/api/users" : `/api/users/${userId}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        email,
        password,
        role,
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { error?: string; id?: string }
      | null;

    setLoading(false);

    if (!response.ok || !data?.id) {
      setError(data?.error ?? "Käyttäjän tallennus epäonnistui.");
      return;
    }

    router.push(`/admin/users/${data.id}`);
    router.refresh();
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="user-name">Nimi</label>
        <input id="user-name" onChange={(event) => setName(event.target.value)} value={name} />
      </div>

      <div className="form-field">
        <label htmlFor="user-email">Sähköposti</label>
        <input
          id="user-email"
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          value={email}
        />
      </div>

      <div className="form-field">
        <label htmlFor="user-role">Rooli</label>
        <select
          id="user-role"
          onChange={(event) => setRole(event.target.value as UserRole)}
          value={role}
        >
          {roleOptions.map((roleOption) => (
            <option key={roleOption} value={roleOption}>
              {roleOption}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="user-password">
          {mode === "create" ? "Salasana" : "Uusi salasana"}
        </label>
        <input
          id="user-password"
          onChange={(event) => setPassword(event.target.value)}
          placeholder={mode === "edit" ? "Jätä tyhjäksi jos ei vaihdeta" : ""}
          type="password"
          value={password}
        />
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <button className="nav-button" disabled={loading} type="submit">
        {loading ? "Tallennetaan..." : "Tallenna käyttäjä"}
      </button>
    </form>
  );
}
