"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type TaskStatus = "TODO" | "IN_PROGRESS" | "DONE";

type Project = { id: string; name: string };
type User = { id: string; name: string | null; email: string };

type TaskFormProps = {
  mode: "create" | "edit";
  taskId?: string;
  initialName?: string;
  initialDescription?: string;
  initialStatus?: TaskStatus;
  initialProjectId?: string;
  initialAssignedToId?: string;
  projects: Project[];
  users: User[];
  // redirectTo: minne siirrytään onnistuneen lähetyksen jälkeen.
  // Admin-puolelta käytetään /admin/tasks/[id], projektikohtaisesta /projects/[id]/tasks.
  redirectTo?: string;
};

export default function TaskForm({
  mode,
  taskId,
  initialName = "",
  initialDescription = "",
  initialStatus = "TODO",
  initialProjectId = "",
  initialAssignedToId = "",
  projects,
  users,
  redirectTo,
}: TaskFormProps) {
  const router = useRouter();

  // Lomakekenttien tila – React hallinnoi näitä controlled inputs -periaatteella.
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [projectId, setProjectId] = useState(initialProjectId);
  const [assignedToId, setAssignedToId] = useState(initialAssignedToId);

  // Virheilmoitus lomakkeen alle, loading estää kaksoislähetyksen.
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Client-side validaatio ennen API-kutsua – nopea palaute ilman verkkoviivettä.
  function validate() {
    if (!name.trim()) return "Tehtävän nimi on pakollinen.";
    if (!projectId) return "Valitse projekti, johon tehtävä kuuluu.";
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setLoading(true);

    // create → POST /api/tasks, edit → PATCH /api/tasks/[taskId]
    const endpoint = mode === "create" ? "/api/tasks" : `/api/tasks/${taskId}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
        status,
        projectId,
        assignedToId: assignedToId || null,
      }),
    });

    // .catch(() => null) koska response.json() heittää errorin jos body on tyhjä.
    const data = (await response.json().catch(() => null)) as
      | { error?: string; id?: string }
      | null;

    setLoading(false);

    if (!response.ok || !data?.id) {
      setError(data?.error ?? "Tehtävän tallennus epäonnistui.");
      return;
    }

    // Toast näkyy oikeassa yläkulmassa – käyttäjä näkee palautteen vaikka sivu vaihtuu.
    toast.success(mode === "create" ? "Tehtävä luotu." : "Tehtävä tallennettu.");
    router.push(redirectTo ?? `/admin/tasks/${data.id}`);
    router.refresh();
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <div className="form-field">
        <label htmlFor="task-name">Tehtävän nimi *</label>
        <input
          id="task-name"
          onChange={(e) => setName(e.target.value)}
          value={name}
        />
      </div>

      <div className="form-field">
        <label htmlFor="task-description">Kuvaus</label>
        <textarea
          id="task-description"
          onChange={(e) => setDescription(e.target.value)}
          value={description}
        />
      </div>

      <div className="form-field">
        <label htmlFor="task-status">Tila</label>
        <select
          id="task-status"
          onChange={(e) => setStatus(e.target.value as TaskStatus)}
          value={status}
        >
          <option value="TODO">TODO</option>
          <option value="IN_PROGRESS">IN_PROGRESS</option>
          <option value="DONE">DONE</option>
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="task-project">Projekti *</label>
        <select
          id="task-project"
          onChange={(e) => setProjectId(e.target.value)}
          value={projectId}
        >
          <option value="">— Valitse projekti —</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="task-assignee">Vastuuhenkilö</label>
        <select
          id="task-assignee"
          onChange={(e) => setAssignedToId(e.target.value)}
          value={assignedToId}
        >
          <option value="">— Ei vastuuhenkilöä —</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name || u.email}
            </option>
          ))}
        </select>
      </div>

      {error ? <p className="error-text">{error}</p> : null}

      <button className="nav-button" disabled={loading} type="submit">
        {loading ? "Tallennetaan..." : "Tallenna tehtävä"}
      </button>
    </form>
  );
}
