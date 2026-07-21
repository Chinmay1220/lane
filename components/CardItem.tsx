"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CalendarDays } from "lucide-react";
import { cn } from "@/lib/cn";
import { PRIORITY_META, labelColor, type Card } from "@/lib/types";

function formatDue(due?: string | null): { text: string; overdue: boolean } | null {
  if (!due) return null;
  const d = new Date(due + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((d.getTime() - today.getTime()) / 86400000);
  const overdue = days < 0;
  let text: string;
  if (days === 0) text = "Today";
  else if (days === 1) text = "Tomorrow";
  else if (days === -1) text = "Yesterday";
  else if (days > 0 && days < 7) text = `In ${days}d`;
  else text = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return { text, overdue };
}

export function CardItem({
  card,
  onOpen,
  overlay = false,
}: {
  card: Card;
  onOpen?: (id: string) => void;
  overlay?: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
  });

  const due = formatDue(card.due);
  const meta = PRIORITY_META[card.priority];

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onClick={() => onOpen?.(card.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen?.(card.id);
        }
      }}
      className={cn(
        "group relative cursor-grab touch-none select-none overflow-hidden rounded-xl border border-border/70 bg-surface/80 p-3 pl-3.5 text-left backdrop-blur-sm shadow-card",
        "transition-all duration-150 hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-lift",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        isDragging && !overlay && "opacity-40",
        overlay && "rotate-3 scale-[1.03] cursor-grabbing border-accent/50 shadow-glow",
      )}
    >
      {/* priority accent bar */}
      <span className={cn("absolute inset-y-0 left-0 w-1", meta.dot)} aria-hidden />

      <div className="flex items-start gap-2">
        <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", meta.dot)} title={meta.label} />
        <p className="flex-1 text-sm font-medium leading-snug text-fg">{card.title}</p>
      </div>

      {(card.labels.length > 0 || due) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pl-4">
          {card.labels.map((l) => (
            <span
              key={l}
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[11px] font-medium ring-1 ring-inset",
                labelColor(l),
              )}
            >
              {l}
            </span>
          ))}
          {due && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[11px] font-medium",
                due.overdue ? "text-rose-500" : "text-muted",
              )}
            >
              <CalendarDays className="h-3 w-3" />
              {due.text}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
