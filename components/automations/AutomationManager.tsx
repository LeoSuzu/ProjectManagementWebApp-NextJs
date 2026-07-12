"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type UserOption = { id: string; name: string | null; email: string };

export type Rule = {
  id: string;
  name: string;
  enabled: boolean;
  trigger: string;
  conditions: Record<string, string> | null;
  action: string;
  actionParams: Record<string, string> | null;
};

const TRIGGER_LABELS: Record<string, string> = {
  TASK_CREATED: "Task created",
  TASK_STATUS_CHANGED: "Status changed",
  TASK_ASSIGNED: "Task assigned",
};

const ACTION_LABELS: Record<string, string> = {
  SET_STATUS: "Set status",
  SET_PRIORITY: "Set priority",
  ASSIGN_TO_USER: "Assign to user",
  NOTIFY_ASSIGNEE: "Notify assignee",
  NOTIFY_USER: "Notify user",
};

const STATUSES = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"];
const PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export default function AutomationManager({
  projectId,
  initialRules,
  users,
}: {
  projectId: string;
  initialRules: Rule[];
  users: UserOption[];
}) {
  const router = useRouter();
  const [rules, setRules] = useState<Rule[]>(initialRules);
  const [saving, setSaving] = useState(false);

  // Builder state
  const [name, setName] = useState("");
  const [trigger, setTrigger] = useState("TASK_STATUS_CHANGED");
  const [toStatus, setToStatus] = useState("DONE");
  const [action, setAction] = useState("NOTIFY_ASSIGNEE");
  const [actionStatus, setActionStatus] = useState("TODO");
  const [actionPriority, setActionPriority] = useState("HIGH");
  const [actionUserId, setActionUserId] = useState(users[0]?.id ?? "");
  const [message, setMessage] = useState("");

  async function toggleRule(rule: Rule) {
    const res = await fetch(`/api/automations/${rule.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled: !rule.enabled }),
    });
    if (res.ok) {
      setRules((prev) =>
        prev.map((r) => (r.id === rule.id ? { ...r, enabled: !r.enabled } : r)),
      );
    } else {
      toast.error("Could not update rule.");
    }
  }

  async function deleteRule(rule: Rule) {
    if (!confirm(`Delete rule "${rule.name}"?`)) return;
    const res = await fetch(`/api/automations/${rule.id}`, { method: "DELETE" });
    if (res.ok) {
      setRules((prev) => prev.filter((r) => r.id !== rule.id));
      toast.success("Rule deleted.");
    } else {
      toast.error("Could not delete rule.");
    }
  }

  async function createRule(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Give the rule a name.");
      return;
    }

    const conditions =
      trigger === "TASK_STATUS_CHANGED" ? { toStatus } : null;

    let actionParams: Record<string, string> | null = null;
    if (action === "SET_STATUS") actionParams = { status: actionStatus };
    if (action === "SET_PRIORITY") actionParams = { priority: actionPriority };
    if (action === "ASSIGN_TO_USER") actionParams = { userId: actionUserId };
    if (action === "NOTIFY_ASSIGNEE" || action === "NOTIFY_USER") {
      actionParams = { message: message || "Task update" };
      if (action === "NOTIFY_USER") actionParams.userId = actionUserId;
    }

    setSaving(true);
    const res = await fetch(`/api/projects/${projectId}/automations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, trigger, conditions, action, actionParams }),
    });
    setSaving(false);

    if (res.ok) {
      const rule = (await res.json()) as Rule;
      setRules((prev) => [...prev, rule]);
      setName("");
      setMessage("");
      toast.success("Automation created.");
      router.refresh();
    } else {
      const err = (await res.json().catch(() => null)) as { error?: string } | null;
      toast.error(err?.error ?? "Rule creation failed.");
    }
  }

  function describeConditions(rule: Rule) {
    if (!rule.conditions) return null;
    const parts: string[] = [];
    if (rule.conditions.toStatus) parts.push(`→ ${rule.conditions.toStatus}`);
    if (rule.conditions.fromStatus) parts.push(`from ${rule.conditions.fromStatus}`);
    if (rule.conditions.priority) parts.push(`priority ${rule.conditions.priority}`);
    return parts.join(", ") || null;
  }

  function describeParams(rule: Rule) {
    const p = rule.actionParams;
    if (!p) return null;
    if (p.status) return p.status;
    if (p.priority) return p.priority;
    if (p.userId) {
      const u = users.find((u) => u.id === p.userId);
      return u ? u.name || u.email : "user";
    }
    if (p.message) return `"${p.message}"`;
    return null;
  }

  return (
    <div className="admin-stack" style={{ marginTop: 24 }}>
      <section className="form-card" style={{ padding: 24 }}>
        <h2 style={{ marginTop: 0 }}>New automation</h2>
        <form onSubmit={createRule} className="form-stack">
          <div className="form-field">
            <label htmlFor="rule-name">Rule name</label>
            <input
              id="rule-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ping assignee when work lands in review"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 14,
            }}
          >
            <div className="form-field">
              <label htmlFor="rule-trigger">When</label>
              <select
                id="rule-trigger"
                value={trigger}
                onChange={(e) => setTrigger(e.target.value)}
              >
                {Object.entries(TRIGGER_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            {trigger === "TASK_STATUS_CHANGED" ? (
              <div className="form-field">
                <label htmlFor="rule-tostatus">…to status</label>
                <select
                  id="rule-tostatus"
                  value={toStatus}
                  onChange={(e) => setToStatus(e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            <div className="form-field">
              <label htmlFor="rule-action">Then</label>
              <select
                id="rule-action"
                value={action}
                onChange={(e) => setAction(e.target.value)}
              >
                {Object.entries(ACTION_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            {action === "SET_STATUS" ? (
              <div className="form-field">
                <label htmlFor="rule-actionstatus">Status</label>
                <select
                  id="rule-actionstatus"
                  value={actionStatus}
                  onChange={(e) => setActionStatus(e.target.value)}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {action === "SET_PRIORITY" ? (
              <div className="form-field">
                <label htmlFor="rule-actionpriority">Priority</label>
                <select
                  id="rule-actionpriority"
                  value={actionPriority}
                  onChange={(e) => setActionPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {action === "ASSIGN_TO_USER" || action === "NOTIFY_USER" ? (
              <div className="form-field">
                <label htmlFor="rule-user">User</label>
                <select
                  id="rule-user"
                  value={actionUserId}
                  onChange={(e) => setActionUserId(e.target.value)}
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || u.email}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>

          {action === "NOTIFY_ASSIGNEE" || action === "NOTIFY_USER" ? (
            <div className="form-field">
              <label htmlFor="rule-message">Notification message</label>
              <input
                id="rule-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Your task moved to review"
              />
            </div>
          ) : null}

          <div>
            <button className="nav-button" type="submit" disabled={saving}>
              {saving ? "Saving…" : "Create automation"}
            </button>
          </div>
        </form>
      </section>

      <section>
        <h2>Rules ({rules.length})</h2>
        <div style={{ display: "grid", gap: 10 }}>
          {rules.length === 0 ? (
            <p className="muted">
              No automations yet. Rules run instantly when their trigger fires.
            </p>
          ) : (
            rules.map((rule) => (
              <div key={rule.id} className="rule-card fade-up">
                <div style={{ display: "grid", gap: 6 }}>
                  <strong>{rule.name}</strong>
                  <div className="rule-flow">
                    <span className="chip">{TRIGGER_LABELS[rule.trigger] ?? rule.trigger}</span>
                    {describeConditions(rule) ? (
                      <span className="chip">{describeConditions(rule)}</span>
                    ) : null}
                    <span className="rule-arrow">→</span>
                    <span className="chip">{ACTION_LABELS[rule.action] ?? rule.action}</span>
                    {describeParams(rule) ? (
                      <span className="chip">{describeParams(rule)}</span>
                    ) : null}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <button
                    type="button"
                    className={`switch ${rule.enabled ? "on" : ""}`}
                    onClick={() => toggleRule(rule)}
                    aria-label={rule.enabled ? "Disable rule" : "Enable rule"}
                    title={rule.enabled ? "Enabled" : "Disabled"}
                  />
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => deleteRule(rule)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
