"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("trunkline-theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    setReady(true);
  }, []);

  function toggle() {
    const cur = document.documentElement.getAttribute("data-theme");
    const sysDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = cur === "dark" || (!cur && sysDark) ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("trunkline-theme", next);
  }

  return (
    <button
      onClick={toggle}
      title="Toggle theme"
      aria-label="Toggle color theme"
      className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--ink-2)] hover:bg-[var(--surface-2)]"
      style={{ visibility: ready ? "visible" : "hidden" }}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M12 3v2.2M12 18.8V21M4.6 4.6l1.5 1.5M17.9 17.9l1.5 1.5M3 12h2.2M18.8 12H21M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="12" cy="12" r="4.3" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </button>
  );
}
