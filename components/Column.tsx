"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useBoard } from "@/lib/store";
import type { Card } from "@/lib/types";
import { CardItem } from "./CardItem";

export function Column({
  id,
  title,
  visibleIds,
  cards,
  totalCount,
  onOpenCard,
}: {
  id: string;
  title: string;
  visibleIds: string[];
  cards: Record<string, Card>;
  totalCount: number;
  onOpenCard: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id });
  const { addCard, renameColumn, deleteColumn } = useBoard();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const commitAdd = () => {
    const created = addCard(id, draft);
    if (created) {
      setDraft("");
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setAdding(false);
    }
  };

  return (
    <section className="flex h-full w-[300px] shrink-0 flex-col">
      <header className="mb-2 flex items-center gap-2 px-1">
        <input
          aria-label="List title"
          value={title}
          onChange={(e) => renameColumn(id, e.target.value)}
          className="min-w-0 flex-1 truncate rounded-md bg-transparent px-1 py-0.5 text-sm font-semibold text-fg outline-none focus:bg-surface focus:ring-1 focus:ring-accent"
        />
        <span className="rounded-md bg-surface px-1.5 py-0.5 text-xs font-medium text-muted">
          {totalCount}
        </span>
        <button
          aria-label={`Add card to ${title}`}
          onClick={() => {
            setAdding(true);
            requestAnimationFrame(() => inputRef.current?.focus());
          }}
          className="rounded-md p-1 text-muted hover:bg-surface hover:text-fg"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          aria-label={`Delete list ${title}`}
          onClick={() => {
            if (confirm(`Delete list "${title}" and its cards?`)) deleteColumn(id);
          }}
          className="rounded-md p-1 text-muted hover:bg-surface hover:text-rose-500"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </header>

      <div
        ref={setNodeRef}
        className={cn(
          "glass flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto rounded-2xl border border-border/60 p-2 transition-all no-scrollbar",
          isOver
            ? "border-accent/50 ring-2 ring-inset ring-accent/40 shadow-glow-sm"
            : "shadow-card",
        )}
      >
        <SortableContext items={visibleIds} strategy={verticalListSortingStrategy}>
          <AnimatePresence initial={false}>
            {visibleIds.map((cid) =>
              cards[cid] ? (
                <motion.div
                  key={cid}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.15 }}
                >
                  <CardItem card={cards[cid]} onOpen={onOpenCard} />
                </motion.div>
              ) : null,
            )}
          </AnimatePresence>
        </SortableContext>

        {visibleIds.length === 0 && (
          <p className="px-2 py-6 text-center text-xs text-subtle">No cards</p>
        )}

        {adding ? (
          <div className="rounded-xl border border-border bg-surface p-2">
            <input
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitAdd();
                if (e.key === "Escape") {
                  setDraft("");
                  setAdding(false);
                }
              }}
              onBlur={() => !draft && setAdding(false)}
              placeholder="Card title, then Enter…"
              className="w-full bg-transparent text-sm outline-none placeholder:text-subtle"
            />
          </div>
        ) : (
          <button
            onClick={() => {
              setAdding(true);
              requestAnimationFrame(() => inputRef.current?.focus());
            }}
            className="flex items-center gap-1.5 rounded-xl px-2 py-2 text-sm text-muted transition-colors hover:bg-surface hover:text-fg"
          >
            <Plus className="h-4 w-4" /> Add a card
          </button>
        )}
      </div>
    </section>
  );
}
