"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type UserOption = {
  id: string;
  name: string | null;
  email: string;
  role: string;
};

type TeamMembersEditFormProps = {
  teamId: string;
  initialName: string;
  initialMotto: string;
  initialProjectId: string;
  selectedUserIds: string[];
  users: UserOption[];
  projects: { id: string; name: string }[];
};

export default function TeamMembersEditForm({
  teamId,
  initialName,
  initialMotto,
  initialProjectId,
  selectedUserIds,
  users,
  projects,
}: TeamMembersEditFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [motto, setMotto] = useState(initialMotto);
  const [projectId, setProjectId] = useState(initialProjectId);
  const [memberIds, setMemberIds] = useState<string[]>(selectedUserIds);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function toggleMember(userId: string) {
    setMemberIds((current) =>
      current.includes(userId)
        ? current.filter((id) => id !== userId)
        : [...current, userId],
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const response = await fetch(`/api/teams/${teamId}/members`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        motto,
        projectId: projectId || null,
        memberIds,
      }),
    });

    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setLoading(false);

    if (!response.ok) {
      setError(data?.error ?? "Tiimin päivitys epäonnistui.");
      return;
    }

    router.push(`/teams/${teamId}/members`);
    router.refresh();
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="team-name">Tiimin nimi</label>
        <input id="team-name" onChange={(event) => setName(event.target.value)} value={name} />
      </div>

      <div className="form-field">
        <label htmlFor="team-motto">Motto</label>
        <input
          id="team-motto"
          onChange={(event) => setMotto(event.target.value)}
          value={motto}
        />
      </div>

      <div className="form-field">
        <label htmlFor="team-project">Liitetty projekti</label>
        <select
          id="team-project"
          onChange={(event) => setProjectId(event.target.value)}
          value={projectId}
        >
          <option value="">Ei projektia vielä</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label>Tiimin jäsenet</label>
        <div className="project-grid" style={{ marginTop: 8 }}>
          {users.map((user) => {
            const checked = memberIds.includes(user.id);

            return (
              <label className="project-card" key={user.id} style={{ cursor: "pointer" }}>
                <input
                  checked={checked}
                  onChange={() => toggleMember(user.id)}
                  style={{ marginBottom: 12 }}
                  type="checkbox"
                />
                <strong>{user.name || user.email}</strong>
                <span className="muted">{user.email}</span>
                <span className="muted">Rooli: {user.role}</span>
              </label>
            );
          })}
        </div>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <button className="nav-button" disabled={loading} type="submit">
        {loading ? "Tallennetaan..." : "Tallenna muutokset"}
      </button>
    </form>
  );
}
