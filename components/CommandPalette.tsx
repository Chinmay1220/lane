"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CornerDownLeft,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Square,
  Sun,
  XCircle,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useBoard } from "@/lib/store";
import { useTheme } from "@/lib/useTheme";

interface Cmd {
  id: string;
  label: string;
  hint?: string;
  icon: React.ElementType;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onOpenCard,
}: {
  open: boolean;
  onClose: () => void;
  onOpenCard: (id: string) => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { theme, toggle } = useTheme();

  const columns = useBoard((s) => s.columns);
  const cards = useBoard((s) => s.cards);
  const addCard = useBoard((s) => s.addCard);
  const clearFilters = useBoard((s) => s.clearFilters);
  const resetBoard = useBoard((s) => s.resetBoard);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const commands = useMemo<Cmd[]>(() => {
    const list: Cmd[] = [];
    // open a card (only when searching, to keep the default view clean)
    if (q.trim()) {
      Object.values(cards)
        .filter((c) => c.title.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 6)
        .forEach((c) =>
          list.push({
            id: `open-${c.id}`,
            label: c.title,
            hint: "Open card",
            icon: Square,
            run: () => {
              onOpenCard(c.id);
              onClose();
            },
          }),
        );
    }
    // create cards
    columns.forEach((col) =>
      list.push({
        id: `new-${col.id}`,
        label: `New card in “${col.title}”`,
        hint: "Create",
        icon: Plus,
        run: () => {
          const title = q.trim() || "New card";
          const id = addCard(col.id, title);
          if (id) onOpenCard(id);
          onClose();
        },
      }),
    );
    list.push(
      {
        id: "theme",
        label: theme === "dark" ? "Switch to light theme" : "Switch to dark theme",
        icon: theme === "dark" ? Sun : Moon,
        run: () => {
          toggle();
          onClose();
        },
      },
      { id: "clear", label: "Clear filters", icon: XCircle, run: () => { clearFilters(); onClose(); } },
      {
        id: "reset",
        label: "Reset board to sample data",
        icon: RotateCcw,
        run: () => {
          if (confirm("Reset the board to the sample data? This clears your changes.")) resetBoard();
          onClose();
        },
      },
    );
    return list;
  }, [q, columns, cards, theme, addCard, clearFilters, resetBoard, toggle, onClose, onOpenCard]);

  const filtered = useMemo(
    () => commands.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()) || c.id.startsWith("new") || c.id.startsWith("open")),
    [commands, q],
  );

  useEffect(() => {
    if (active >= filtered.length) setActive(0);
  }, [filtered.length, active]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[active]?.run();
    } else if (e.key === "Escape") {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-start justify-center pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ y: -12, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -8, opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="glass-strong relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-border/60 shadow-lift"
          >
            <div className="flex items-center gap-2 border-b border-border px-4">
              <Search className="h-4 w-4 text-muted" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKey}
                placeholder="Search cards or type a command…"
                className="w-full bg-transparent py-3.5 text-sm outline-none placeholder:text-subtle"
              />
            </div>
            <ul className="max-h-[320px] overflow-y-auto p-1.5">
              {filtered.length === 0 && (
                <li className="px-3 py-6 text-center text-sm text-subtle">No matches</li>
              )}
              {filtered.map((c, i) => {
                const Icon = c.icon;
                return (
                  <li key={c.id}>
                    <button
                      onMouseEnter={() => setActive(i)}
                      onClick={() => c.run()}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm",
                        i === active ? "bg-accent/10 text-fg" : "text-muted hover:text-fg",
                      )}
                    >
                      <Icon className={cn("h-4 w-4", i === active ? "text-accent" : "text-subtle")} />
                      <span className="flex-1 truncate text-fg">{c.label}</span>
                      {c.hint && <span className="text-[11px] text-subtle">{c.hint}</span>}
                      {i === active && <CornerDownLeft className="h-3.5 w-3.5 text-subtle" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
