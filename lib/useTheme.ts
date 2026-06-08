"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/** Reads/writes the theme, keeping the <html> class and localStorage in sync.
 *  Initial paint is handled by the inline script in app/layout.tsx (no flash). */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggle = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("lane.theme", next);
      } catch {}
      return next;
    });
  };

  return { theme, toggle };
}
