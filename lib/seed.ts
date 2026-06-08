import type { BoardData } from "./types";

/** Deterministic starter board so a first-time visitor sees a populated, realistic UI. */
export function seedBoard(): BoardData {
  const now = Date.now();
  const mk = (
    id: string,
    title: string,
    priority: "low" | "medium" | "high",
    labels: string[],
    notes = "",
    dueOffsetDays: number | null = null,
  ) => ({
    id,
    title,
    notes,
    priority,
    labels,
    due:
      dueOffsetDays == null
        ? null
        : new Date(now + dueOffsetDays * 86400000).toISOString().slice(0, 10),
    createdAt: now,
  });

  const cards = {
    c1: mk("c1", "Design empty-state illustrations", "low", ["design"], "", 6),
    c2: mk("c2", "Spec the command palette actions", "medium", ["design", "spec"]),
    c3: mk("c3", "Set up drag-and-drop with dnd-kit", "high", ["frontend"], "Cross-column move + reorder.", 1),
    c4: mk("c4", "Persist board state to localStorage", "medium", ["frontend"]),
    c5: mk("c5", "Keyboard navigation + focus traps", "high", ["frontend", "a11y"], "", 3),
    c6: mk("c6", "Wire up theme toggle (light/dark)", "low", ["frontend"]),
    c7: mk("c7", "Project scaffolding + Tailwind tokens", "medium", ["frontend"]),
    c8: mk("c8", "Pick palette + type scale", "low", ["design"]),
  };

  return {
    cards,
    columns: [
      { id: "backlog", title: "Backlog", cardIds: ["c1", "c2"] },
      { id: "todo", title: "To do", cardIds: ["c3", "c4", "c5"] },
      { id: "doing", title: "In progress", cardIds: ["c6"] },
      { id: "done", title: "Done", cardIds: ["c7", "c8"] },
    ],
  };
}
