"use client";

import { Command, Layers, Moon, Search, Sun } from "lucide-react";
import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import { useBoard } from "@/lib/store";
import { PRIORITY_META, type Priority } from "@/lib/types";
import { useTheme } from "@/lib/useTheme";

const PRIORITIES: Priority[] = ["high", "medium", "low"];

export const Toolbar = forwardRef<HTMLInputElement, { onOpenPalette: () => void }>(
  function Toolbar({ onOpenPalette }, searchRef) {
    const filters = useBoard((s) => s.filters);
    const setQuery = useBoard((s) => s.setQuery);
    const togglePriority = useBoard((s) => s.togglePriority);
    const { theme, toggle } = useTheme();

    return (
      <header className="glass sticky top-0 z-30 flex flex-wrap items-center gap-3 border-b border-border/60 px-4 py-3 md:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-gradient text-accent-fg shadow-glow-sm">
            <Layers className="h-4 w-4" />
          </div>
          <span className="shimmer-text animate-shimmer text-lg font-extrabold tracking-tight">
            Lane
          </span>
        </div>

        <div className="relative ml-1 flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input
            ref={searchRef}
            value={filters.query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cards…  (press /)"
            className="w-full rounded-lg border border-border bg-surface py-1.5 pl-8 pr-3 text-sm outline-none placeholder:text-subtle focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </div>

        <div className="flex items-center gap-1">
          {PRIORITIES.map((p) => {
            const on = filters.priorities.includes(p);
            return (
              <button
                key={p}
                onClick={() => togglePriority(p)}
                aria-pressed={on}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium capitalize transition-colors",
                  on
                    ? "border-accent/40 bg-accent/10 text-fg"
                    : "border-border bg-surface text-muted hover:text-fg",
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", PRIORITY_META[p].dot)} />
                {p}
              </button>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={onOpenPalette}
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs text-muted transition-colors hover:text-fg"
          >
            <Command className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Commands</span>
            <kbd>⌘K</kbd>
          </button>
          <button
            onClick={toggle}
            aria-label="Toggle theme"
            className="rounded-lg border border-border bg-surface p-2 text-muted transition-colors hover:text-fg"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>
    );
  },
);
