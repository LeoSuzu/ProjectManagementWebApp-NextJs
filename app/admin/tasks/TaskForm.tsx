"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type TaskStatus = "BACKLOG" | "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "DONE";
type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

type Project = { id: string; name: string };
type User = { id: string; name: string | null; email: string };

type TaskFormProps = {
  mode: "create" | "edit";
  taskId?: string;
  initialName?: string;
  initialDescription?: string;
  initialStatus?: TaskStatus;
  initialPriority?: TaskPriority;
  initialDueDate?: string; // yyyy-mm-dd
  initialLabels?: string[];
  initialProjectId?: string;
  initialAssignedToId?: string;
  projects: Project[];
  users: User[];
  // redirectTo: minne siirrytään onnistuneen lähetyksen jälkeen.
  redirectTo?: string;
};

const STATUSES: TaskStatus[] = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const PRIORITIES: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function TaskForm({
  mode,
  taskId,
  initialName = "",
  initialDescription = "",
  initialStatus = "TODO",
  initialPriority = "MEDIUM",
  initialDueDate = "",
  initialLabels = [],
  initialProjectId = "",
  initialAssignedToId = "",
  projects,
  users,
  redirectTo,
}: TaskFormProps) {
  const router = useRouter();

  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [status, setStatus] = useState<TaskStatus>(initialStatus);
  const [priority, setPriority] = useState<TaskPriority>(initialPriority);
  const [dueDate, setDueDate] = useState(initialDueDate);
  const [labels, setLabels] = useState(initialLabels.join(", "));
  const [projectId, setProjectId] = useState(initialProjectId);
  const [assignedToId, setAssignedToId] = useState(initialAssignedToId);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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

    const endpoint = mode === "create" ? "/api/tasks" : `/api/tasks/${taskId}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || null,
        status,
        priority,
        dueDate: dueDate || null,
        labels: labels
          .split(",")
          .map((l) => l.trim())
          .filter(Boolean),
        projectId,
        assignedToId: assignedToId || null,
      }),
    });

    const data = (await response.json().catch(() => null)) as
      | { error?: string; id?: string }
      | null;

    setLoading(false);

    if (!response.ok || !data?.id) {
      setError(data?.error ?? "Tehtävän tallennus epäonnistui.");
      return;
    }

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
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="task-priority">Prioriteetti</label>
        <select
          id="task-priority"
          onChange={(e) => setPriority(e.target.value as TaskPriority)}
          value={priority}
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label htmlFor="task-duedate">Määräpäivä</label>
        <input
          id="task-duedate"
          type="date"
          onChange={(e) => setDueDate(e.target.value)}
          value={dueDate}
        />
      </div>

      <div className="form-field">
        <label htmlFor="task-labels">Labelit (pilkulla eroteltuna)</label>
        <input
          id="task-labels"
          placeholder="frontend, bug, v2"
          onChange={(e) => setLabels(e.target.value)}
          value={labels}
        />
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
