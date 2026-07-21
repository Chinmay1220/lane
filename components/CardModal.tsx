"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useBoard } from "@/lib/store";
import { PRIORITY_META, labelColor, type Priority } from "@/lib/types";

const PRIORITIES: Priority[] = ["low", "medium", "high"];

export function CardModal({ cardId, onClose }: { cardId: string | null; onClose: () => void }) {
  const card = useBoard((s) => (cardId ? s.cards[cardId] : undefined));
  const { updateCard, deleteCard } = useBoard();
  const [labelDraft, setLabelDraft] = useState("");
  const titleRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (cardId) requestAnimationFrame(() => titleRef.current?.focus());
  }, [cardId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (cardId) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [cardId, onClose]);

  const open = Boolean(cardId && card);

  const addLabel = () => {
    const l = labelDraft.trim().toLowerCase();
    if (!l || !card) return;
    if (!card.labels.includes(l)) updateCard(card.id, { labels: [...card.labels, l] });
    setLabelDraft("");
  };

  return (
    <AnimatePresence>
      {open && card && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Card details"
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="glass-strong relative z-10 flex h-full w-full max-w-md flex-col border-l border-border/60 shadow-lift"
          >
            <header className="flex items-center justify-between border-b border-border px-5 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Card details
              </span>
              <button
                onClick={onClose}
                aria-label="Close"
                className="rounded-md p-1 text-muted hover:bg-surface hover:text-fg"
              >
                <X className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
              <textarea
                ref={titleRef}
                value={card.title}
                onChange={(e) => updateCard(card.id, { title: e.target.value })}
                rows={2}
                className="w-full resize-none rounded-lg bg-transparent text-lg font-semibold leading-snug text-fg outline-none focus:bg-surface focus:px-2 focus:py-1 focus:ring-1 focus:ring-accent"
              />

              {/* priority */}
              <Field label="Priority">
                <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p}
                      onClick={() => updateCard(card.id, { priority: p })}
                      className={cn(
                        "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors",
                        card.priority === p ? "bg-elevated text-fg shadow-card" : "text-muted hover:text-fg",
                      )}
                    >
                      <span className={cn("h-2 w-2 rounded-full", PRIORITY_META[p].dot)} />
                      {p}
                    </button>
                  ))}
                </div>
              </Field>

              {/* due date */}
              <Field label="Due date">
                <input
                  type="date"
                  value={card.due ?? ""}
                  onChange={(e) => updateCard(card.id, { due: e.target.value || null })}
                  className="rounded-lg border border-border bg-surface px-2.5 py-1.5 text-sm text-fg outline-none focus:ring-1 focus:ring-accent"
                />
              </Field>

              {/* labels */}
              <Field label="Labels">
                <div className="flex flex-wrap items-center gap-1.5">
                  {card.labels.map((l) => (
                    <span
                      key={l}
                      className={cn(
                        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium ring-1 ring-inset",
                        labelColor(l),
                      )}
                    >
                      {l}
                      <button
                        aria-label={`Remove ${l}`}
                        onClick={() =>
                          updateCard(card.id, { labels: card.labels.filter((x) => x !== l) })
                        }
                        className="opacity-60 hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <input
                    value={labelDraft}
                    onChange={(e) => setLabelDraft(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && addLabel()}
                    placeholder="add label…"
                    className="w-24 bg-transparent text-xs outline-none placeholder:text-subtle"
                  />
                </div>
              </Field>

              {/* notes */}
              <Field label="Notes">
                <textarea
                  value={card.notes ?? ""}
                  onChange={(e) => updateCard(card.id, { notes: e.target.value })}
                  rows={6}
                  placeholder="Add details…"
                  className="w-full resize-none rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-subtle focus:ring-1 focus:ring-accent"
                />
              </Field>
            </div>

            <footer className="border-t border-border px-5 py-3">
              <button
                onClick={() => {
                  deleteCard(card.id);
                  onClose();
                }}
                className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-500 transition-colors hover:bg-rose-500/10"
              >
                <Trash2 className="h-4 w-4" /> Delete card
              </button>
            </footer>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="text-xs font-medium uppercase tracking-wider text-muted">{label}</div>
      {children}
    </div>
  );
}
