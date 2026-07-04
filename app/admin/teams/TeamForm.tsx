"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ProjectOption = {
  id: string;
  name: string;
};

type ManagerOption = {
  id: string;
  name: string | null;
  email: string;
  role: string;
};

type TeamFormProps = {
  mode: "create" | "edit";
  teamId?: string;
  initialName?: string;
  initialMotto?: string;
  initialProjectId?: string;
  initialManagerId?: string;
  projects: ProjectOption[];
  managers: ManagerOption[];
};

export default function TeamForm({
  mode,
  teamId,
  initialName = "",
  initialMotto = "",
  initialProjectId = "",
  initialManagerId = "",
  projects,
  managers,
}: TeamFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [motto, setMotto] = useState(initialMotto);
  const [projectId, setProjectId] = useState(initialProjectId);
  const [managerId, setManagerId] = useState(initialManagerId);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const endpoint = mode === "create" ? "/api/teams" : `/api/teams/${teamId}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const response = await fetch(endpoint, {
      method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        motto,
        projectId: projectId || null,
        managerId,
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { error?: string; id?: string }
      | null;

    setLoading(false);

    if (!response.ok || !data?.id) {
      setError(data?.error ?? "Tiimin tallennus epäonnistui.");
      return;
    }

    router.push(`/admin/teams/${data.id}`);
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
        <label htmlFor="team-manager">Manageri</label>
        <select
          id="team-manager"
          onChange={(event) => setManagerId(event.target.value)}
          value={managerId}
        >
          <option value="">Valitse manageri</option>
          {managers.map((manager) => (
            <option key={manager.id} value={manager.id}>
              {manager.name || manager.email} ({manager.role})
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="team-project">Projekti</label>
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

      {error ? <p className="error-text">{error}</p> : null}

      <button className="nav-button" disabled={loading} type="submit">
        {loading ? "Tallennetaan..." : "Tallenna tiimi"}
      </button>
    </form>
  );
}
