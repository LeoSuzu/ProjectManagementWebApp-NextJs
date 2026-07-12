"use client";

import { useState } from "react";

// Toggles dark / light theme. Persists in localStorage ("jw-theme"),
// applied before paint by the inline script in app/layout.tsx.
export default function ThemeToggle() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    if (typeof window === "undefined") return "dark";
    return localStorage.getItem("jw-theme") === "light" ? "light" : "dark";
  });

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    localStorage.setItem("jw-theme", next);
  }

  return (
    <button
      type="button"
      className="notif-bell"
      onClick={toggle}
      aria-label="Toggle theme"
      title="Toggle theme"
      suppressHydrationWarning
    >
      {theme === "dark" ? "☀️" : "🌙"}
    </button>
  );
}
