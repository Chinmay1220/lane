"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { useBoard } from "@/lib/store";
import type { Card } from "@/lib/types";
import { CardItem } from "./CardItem";
import { Column } from "./Column";

function matches(card: Card, query: string, priorities: string[]): boolean {
  if (priorities.length && !priorities.includes(card.priority)) return false;
  if (!query) return true;
  const q = query.toLowerCase();
  return (
    card.title.toLowerCase().includes(q) ||
    (card.notes ?? "").toLowerCase().includes(q) ||
    card.labels.some((l) => l.toLowerCase().includes(q))
  );
}

export function Board({ onOpenCard }: { onOpenCard: (id: string) => void }) {
  const columns = useBoard((s) => s.columns);
  const cards = useBoard((s) => s.cards);
  const filters = useBoard((s) => s.filters);
  const moveCard = useBoard((s) => s.moveCard);
  const setColumnCards = useBoard((s) => s.setColumnCards);
  const addColumn = useBoard((s) => s.addColumn);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [newListOpen, setNewListOpen] = useState(false);
  const [newList, setNewList] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const findColumn = (id: string) => {
    const s = useBoard.getState();
    return s.columns.find((c) => c.id === id) ?? s.columns.find((c) => c.cardIds.includes(id));
  };

  const onDragStart = (e: DragStartEvent) => setActiveId(String(e.active.id));

  const onDragOver = (e: DragOverEvent) => {
    const { active, over } = e;
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    const activeCol = findColumn(activeId);
    const overCol = findColumn(overId);
    if (!activeCol || !overCol || activeCol.id === overCol.id) return;

    // moving into a different column: insert at the over-card's position (or end)
    const overIsColumn = overCol.id === overId;
    const overIndex = overIsColumn ? overCol.cardIds.length : overCol.cardIds.indexOf(overId);
    moveCard(activeId, overCol.id, overIndex < 0 ? overCol.cardIds.length : overIndex);
  };

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    setActiveId(null);
    if (!over) return;
    const activeId = String(active.id);
    const overId = String(over.id);
    const col = findColumn(activeId);
    if (!col) return;
    const overIsColumn = col.id === overId;
    const oldIndex = col.cardIds.indexOf(activeId);
    const newIndex = overIsColumn ? col.cardIds.length - 1 : col.cardIds.indexOf(overId);
    if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
      setColumnCards(col.id, arrayMove(col.cardIds, oldIndex, newIndex));
    }
  };

  const activeCard = activeId ? cards[activeId] : null;

  const visibleByColumn = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const c of columns) {
      map[c.id] = c.cardIds.filter((id) => cards[id] && matches(cards[id], filters.query, filters.priorities));
    }
    return map;
  }, [columns, cards, filters]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="flex h-full gap-4 overflow-x-auto px-4 pb-4 pt-2 md:px-6">
        {columns.map((c) => (
          <Column
            key={c.id}
            id={c.id}
            title={c.title}
            visibleIds={visibleByColumn[c.id] ?? []}
            cards={cards}
            totalCount={c.cardIds.length}
            onOpenCard={onOpenCard}
          />
        ))}

        {/* add list */}
        <div className="w-[300px] shrink-0 pt-8">
          {newListOpen ? (
            <div className="rounded-xl border border-border bg-surface p-2">
              <input
                autoFocus
                value={newList}
                onChange={(e) => setNewList(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && newList.trim()) {
                    addColumn(newList);
                    setNewList("");
                    setNewListOpen(false);
                  }
                  if (e.key === "Escape") {
                    setNewList("");
                    setNewListOpen(false);
                  }
                }}
                onBlur={() => !newList && setNewListOpen(false)}
                placeholder="List name, then Enter…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-subtle"
              />
            </div>
          ) : (
            <button
              onClick={() => setNewListOpen(true)}
              className="flex w-full items-center gap-1.5 rounded-xl border border-dashed border-border px-3 py-2.5 text-sm text-muted transition-colors hover:border-accent/50 hover:text-fg"
            >
              <Plus className="h-4 w-4" /> Add list
            </button>
          )}
        </div>
      </div>

      <DragOverlay dropAnimation={{ duration: 180, easing: "cubic-bezier(0.2,0,0,1)" }}>
        {activeCard ? <CardItem card={activeCard} overlay /> : null}
      </DragOverlay>
    </DndContext>
  );
}
