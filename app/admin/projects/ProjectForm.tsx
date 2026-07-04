"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type ProjectStatus = "PLANNED" | "ACTIVE" | "HALTED" | "COMPLETED";

type ProjectFormProps = {
  mode: "create" | "edit";
  projectId?: string;
  initialName?: string;
  initialDescription?: string;
  initialSpecDocumentLink?: string;
  initialStatus?: ProjectStatus;
};

export default function ProjectForm({
  mode,
  projectId,
  initialName = "",
  initialDescription = "",
  initialSpecDocumentLink = "",
  initialStatus = "PLANNED",
}: ProjectFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [specDocumentLink, setSpecDocumentLink] = useState(initialSpecDocumentLink);
  const [status, setStatus] = useState<ProjectStatus>(initialStatus);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    const endpoint = mode === "create" ? "/api/projects" : `/api/projects/${projectId}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const response = await fetch(endpoint, {
      method,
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
      setError(data?.error ?? "Projektin tallennus epäonnistui.");
      return;
    }

    router.push(`/admin/projects/${data.id}`);
    router.refresh();
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="project-name">Projektin nimi</label>
        <input
          id="project-name"
          onChange={(event) => setName(event.target.value)}
          value={name}
        />
      </div>

      <div className="form-field">
        <label htmlFor="project-description">Kuvaus</label>
        <textarea
          id="project-description"
          onChange={(event) => setDescription(event.target.value)}
          value={description}
        />
      </div>

      <div className="form-field">
        <label htmlFor="project-spec">Spec-dokumentin linkki</label>
        <input
          id="project-spec"
          onChange={(event) => setSpecDocumentLink(event.target.value)}
          value={specDocumentLink}
        />
      </div>

      <div className="form-field">
        <label htmlFor="project-status">Status</label>
        <select
          id="project-status"
          onChange={(event) => setStatus(event.target.value as ProjectStatus)}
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
  );
}
