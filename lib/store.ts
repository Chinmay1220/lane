"use client";

import { nanoid } from "nanoid";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { seedBoard } from "./seed";
import type { Card, Priority } from "./types";

interface Filters {
  query: string;
  priorities: Priority[]; // empty = all
}

interface State {
  columns: { id: string; title: string; cardIds: string[] }[];
  cards: Record<string, Card>;
  filters: Filters;
  hasHydrated: boolean;

  // card actions
  addCard: (columnId: string, title: string) => string | null;
  updateCard: (id: string, patch: Partial<Card>) => void;
  deleteCard: (id: string) => void;
  moveCard: (cardId: string, toColumnId: string, toIndex: number) => void;
  setColumnCards: (columnId: string, cardIds: string[]) => void;

  // column actions
  addColumn: (title: string) => void;
  renameColumn: (id: string, title: string) => void;
  deleteColumn: (id: string) => void;

  // ui
  setQuery: (q: string) => void;
  togglePriority: (p: Priority) => void;
  clearFilters: () => void;
  resetBoard: () => void;
  setHydrated: () => void;
}

function columnOf(state: State, cardId: string) {
  return state.columns.find((c) => c.cardIds.includes(cardId));
}

const seed = seedBoard();

export const useBoard = create<State>()(
  persist(
    (set, get) => ({
      columns: seed.columns,
      cards: seed.cards,
      filters: { query: "", priorities: [] },
      hasHydrated: false,

      addCard: (columnId, title) => {
        const t = title.trim();
        if (!t) return null;
        const id = nanoid(8);
        const card: Card = {
          id,
          title: t,
          notes: "",
          priority: "medium",
          labels: [],
          due: null,
          createdAt: Date.now(),
        };
        set((s) => ({
          cards: { ...s.cards, [id]: card },
          columns: s.columns.map((c) =>
            c.id === columnId ? { ...c, cardIds: [...c.cardIds, id] } : c,
          ),
        }));
        return id;
      },

      updateCard: (id, patch) =>
        set((s) => (s.cards[id] ? { cards: { ...s.cards, [id]: { ...s.cards[id], ...patch } } } : s)),

      deleteCard: (id) =>
        set((s) => {
          const cards = { ...s.cards };
          delete cards[id];
          return {
            cards,
            columns: s.columns.map((c) => ({ ...c, cardIds: c.cardIds.filter((x) => x !== id) })),
          };
        }),

      moveCard: (cardId, toColumnId, toIndex) =>
        set((s) => {
          const from = columnOf(s, cardId);
          if (!from) return s;
          const columns = s.columns.map((c) => {
            if (c.id === from.id && c.id === toColumnId) {
              // reorder within same column
              const ids = c.cardIds.filter((x) => x !== cardId);
              const idx = Math.max(0, Math.min(toIndex, ids.length));
              ids.splice(idx, 0, cardId);
              return { ...c, cardIds: ids };
            }
            if (c.id === from.id) return { ...c, cardIds: c.cardIds.filter((x) => x !== cardId) };
            if (c.id === toColumnId) {
              const ids = c.cardIds.filter((x) => x !== cardId);
              const idx = Math.max(0, Math.min(toIndex, ids.length));
              ids.splice(idx, 0, cardId);
              return { ...c, cardIds: ids };
            }
            return c;
          });
          return { columns };
        }),

      setColumnCards: (columnId, cardIds) =>
        set((s) => ({
          columns: s.columns.map((c) => (c.id === columnId ? { ...c, cardIds } : c)),
        })),

      addColumn: (title) =>
        set((s) => ({
          columns: [...s.columns, { id: nanoid(6), title: title.trim() || "New list", cardIds: [] }],
        })),

      renameColumn: (id, title) =>
        set((s) => ({
          columns: s.columns.map((c) => (c.id === id ? { ...c, title: title.trim() || c.title } : c)),
        })),

      deleteColumn: (id) =>
        set((s) => {
          const col = s.columns.find((c) => c.id === id);
          if (!col) return s;
          const cards = { ...s.cards };
          col.cardIds.forEach((cid) => delete cards[cid]);
          return { cards, columns: s.columns.filter((c) => c.id !== id) };
        }),

      setQuery: (q) => set((s) => ({ filters: { ...s.filters, query: q } })),
      togglePriority: (p) =>
        set((s) => {
          const has = s.filters.priorities.includes(p);
          return {
            filters: {
              ...s.filters,
              priorities: has
                ? s.filters.priorities.filter((x) => x !== p)
                : [...s.filters.priorities, p],
            },
          };
        }),
      clearFilters: () => set((s) => ({ filters: { query: "", priorities: [] } })),
      resetBoard: () => {
        const fresh = seedBoard();
        set({ columns: fresh.columns, cards: fresh.cards, filters: { query: "", priorities: [] } });
      },
      setHydrated: () => set({ hasHydrated: true }),
    }),
    {
      name: "lane.board.v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ columns: s.columns, cards: s.cards }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    },
  ),
);
