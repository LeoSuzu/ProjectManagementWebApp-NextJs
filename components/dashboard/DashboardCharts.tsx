"use client";

import { motion } from "framer-motion";

// Dependency-free animated SVG charts (framer-motion for entrance animation).

const STATUS_COLORS: Record<string, string> = {
  BACKLOG: "#94a3b8",
  TODO: "#22d3ee",
  IN_PROGRESS: "#a78bfa",
  IN_REVIEW: "#fbbf24",
  DONE: "#34d399",
};

const STATUS_LABELS: Record<string, string> = {
  BACKLOG: "Backlog",
  TODO: "To do",
  IN_PROGRESS: "In progress",
  IN_REVIEW: "In review",
  DONE: "Done",
};

export function StatusDonut({ data }: { data: Record<string, number> }) {
  const entries = Object.entries(data).filter(([, v]) => v > 0);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total === 0) {
    return <p className="muted">No tasks yet.</p>;
  }

  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;

  return (
    <div style={{ display: "flex", gap: 24, alignItems: "center", flexWrap: "wrap" }}>
      <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Tasks by status">
        <g transform="rotate(-90 90 90)">
          {entries.map(([status, value], i) => {
            const frac = value / total;
            const dash = frac * C;
            const el = (
              <motion.circle
                key={status}
                cx="90"
                cy="90"
                r={R}
                fill="none"
                stroke={STATUS_COLORS[status] ?? "#8b5cf6"}
                strokeWidth="18"
                strokeDasharray={`${dash} ${C - dash}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.15 * i, duration: 0.6 }}
              />
            );
            offset += dash;
            return el;
          })}
        </g>
        <text
          x="90"
          y="86"
          textAnchor="middle"
          fill="currentColor"
          style={{ fontSize: 30, fontWeight: 800 }}
        >
          {total}
        </text>
        <text x="90" y="106" textAnchor="middle" fill="var(--muted, #9aa3c0)" style={{ fontSize: 11 }}>
          tasks
        </text>
      </svg>
      <div style={{ display: "grid", gap: 6 }}>
        {entries.map(([status, value]) => (
          <div key={status} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem" }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: STATUS_COLORS[status] ?? "#8b5cf6",
                display: "inline-block",
              }}
            />
            <span className="muted">{STATUS_LABELS[status] ?? status}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ThroughputChart({
  data,
}: {
  data: { date: string; done: number; created: number }[];
}) {
  const W = 560;
  const H = 180;
  const PAD = 24;
  const max = Math.max(1, ...data.map((d) => Math.max(d.done, d.created)));
  const stepX = (W - PAD * 2) / Math.max(1, data.length - 1);

  const toPoints = (key: "done" | "created") =>
    data
      .map(
        (d, i) =>
          `${PAD + i * stepX},${H - PAD - (d[key] / max) * (H - PAD * 2)}`,
      )
      .join(" ");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: "100%", height: "auto" }}
      role="img"
      aria-label="14 day throughput"
    >
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line
          key={f}
          x1={PAD}
          x2={W - PAD}
          y1={H - PAD - f * (H - PAD * 2)}
          y2={H - PAD - f * (H - PAD * 2)}
          stroke="currentColor"
          opacity="0.08"
        />
      ))}
      <motion.polyline
        points={toPoints("created")}
        fill="none"
        stroke="#22d3ee"
        strokeWidth="2.5"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeOut" }}
      />
      <motion.polyline
        points={toPoints("done")}
        fill="none"
        stroke="#34d399"
        strokeWidth="2.5"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.1, ease: "easeOut", delay: 0.2 }}
      />
      <g style={{ fontSize: 10 }} fill="var(--muted, #9aa3c0)">
        <text x={PAD} y={H - 6}>{data[0]?.date.slice(5)}</text>
        <text x={W - PAD} y={H - 6} textAnchor="end">
          {data[data.length - 1]?.date.slice(5)}
        </text>
      </g>
      <g style={{ fontSize: 11 }}>
        <circle cx={W - 150} cy={14} r={4} fill="#22d3ee" />
        <text x={W - 142} y={18} fill="var(--muted, #9aa3c0)">created</text>
        <circle cx={W - 74} cy={14} r={4} fill="#34d399" />
        <text x={W - 66} y={18} fill="var(--muted, #9aa3c0)">done</text>
      </g>
    </svg>
  );
}

export function WorkloadBars({
  data,
}: {
  data: { user: { id: string; name: string | null; email: string } | null; count: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => d.count));
  if (data.length === 0) return <p className="muted">No assigned open tasks.</p>;

  return (
    <div>
      {data.map((row, i) =>
        row.user ? (
          <div key={row.user.id} className="workload-row">
            <span className="avatar-dot" title={row.user.name || row.user.email}>
              {(row.user.name || row.user.email)
                .split(/[\s@.]+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((p) => p[0]?.toUpperCase())
                .join("")}
            </span>
            <div className="workload-bar">
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: `${(row.count / max) * 100}%` }}
                transition={{ duration: 0.7, delay: 0.08 * i, ease: [0.22, 1, 0.36, 1] }}
                style={{ display: "block" }}
              />
            </div>
            <strong style={{ fontSize: "0.85rem" }}>{row.count}</strong>
          </div>
        ) : null,
      )}
    </div>
  );
}
