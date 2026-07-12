import Link from "next/link";
import { auth } from "@/lib/auth";

export default async function HomePage() {
  const session = await auth();
  const signedIn = Boolean(session?.user);

  return (
    <main className="page-section">
      <div className="shell">
        <section className="hero fade-up">
          <p className="status-badge">⚡ JobWizard</p>
          <h1>
            Project management,{" "}
            <span className="gradient-text">conjured — not configured.</span>
          </h1>
          <p className="page-lead" style={{ maxWidth: 640 }}>
            Drag-and-drop boards, live dashboards, and automations that do the
            busywork for you. Everything Jira makes you set up, JobWizard just does.
          </p>
          <div className="inline-actions" style={{ marginTop: 22 }}>
            {signedIn ? (
              <>
                <Link className="nav-button" href="/dashboard">
                  Open dashboard
                </Link>
                <Link className="nav-link" href="/board">
                  Go to board →
                </Link>
              </>
            ) : (
              <>
                <Link className="nav-button" href="/register">
                  Get started free
                </Link>
                <Link className="nav-link" href="/login">
                  Sign in →
                </Link>
              </>
            )}
          </div>
        </section>

        <section className="card-grid">
          <article className="card fade-up fade-up-1">
            <h2>🧲 Kanban that flows</h2>
            <p className="muted">
              Five-column drag-and-drop board per project and across all projects.
              Move a card, the status updates, the team gets notified — instantly.
            </p>
          </article>

          <article className="card fade-up fade-up-2">
            <h2>📊 Living dashboard</h2>
            <p className="muted">
              Animated throughput charts, workload per person, urgent-task counters
              and a real-time activity feed. Know the state of play at a glance.
            </p>
          </article>

          <article className="card fade-up fade-up-3">
            <h2>🤖 Automations</h2>
            <p className="muted">
              &ldquo;When a task hits review, notify the assignee.&rdquo; Build rules in
              seconds — triggers, conditions, actions. JobWizard handles the rest.
            </p>
          </article>

          <article className="card fade-up fade-up-4">
            <h2>🔔 Smart notifications</h2>
            <p className="muted">
              In-app notification center with unread badges. Automations, mentions
              and assignments land in one place, not in your email.
            </p>
          </article>

          <article className="card fade-up fade-up-2">
            <h2>👥 Teams &amp; roles</h2>
            <p className="muted">
              Role-based access for admins, project managers, trainees and customers.
              Everyone sees exactly what they should — nothing more.
            </p>
          </article>

          <article className="card fade-up fade-up-3">
            <h2>🎯 Priorities &amp; due dates</h2>
            <p className="muted">
              Urgency chips, overdue warnings and labels on every card. The important
              work is impossible to miss.
            </p>
          </article>
        </section>
      </div>
    </main>
  );
}
