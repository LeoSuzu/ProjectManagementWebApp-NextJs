"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

type Notification = {
  id: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

function timeAgo(iso: string) {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "now";
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  if (s < 86400) return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);
  const wrapRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications");
      if (!res.ok) return;
      const data = (await res.json()) as {
        notifications: Notification[];
        unread: number;
      };
      setItems(data.notifications);
      setUnread(data.unread);
    } catch {
      // silent – bell is non-critical
    }
  }, []);

  useEffect(() => {
    // Deferred so the initial fetch never sets state synchronously in the effect.
    const t = setTimeout(load, 0);
    const id = setInterval(load, 30_000);
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, [load]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      await fetch("/api/notifications", { method: "PATCH" }).catch(() => {});
      setUnread(0);
      setItems((prev) =>
        prev.map((n) => (n.readAt ? n : { ...n, readAt: new Date().toISOString() })),
      );
    }
  }

  return (
    <div className="notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className="notif-bell"
        onClick={toggle}
        aria-label="Notifications"
      >
        🔔
        {unread > 0 ? <span className="notif-badge">{unread}</span> : null}
      </button>

      {open ? (
        <div className="notif-panel fade-up">
          {items.length === 0 ? (
            <div className="notif-item muted">No notifications yet.</div>
          ) : (
            items.map((n) => {
              const inner = (
                <>
                  <strong>{n.title}</strong>
                  {n.body ? <span className="muted">{n.body}</span> : null}
                  <span className="activity-time">{timeAgo(n.createdAt)} ago</span>
                </>
              );
              return n.link ? (
                <Link
                  key={n.id}
                  href={n.link}
                  className={`notif-item ${n.readAt ? "" : "unread"}`}
                  onClick={() => setOpen(false)}
                >
                  {inner}
                </Link>
              ) : (
                <div key={n.id} className={`notif-item ${n.readAt ? "" : "unread"}`}>
                  {inner}
                </div>
              );
            })
          )}
        </div>
      ) : null}
    </div>
  );
}
