# Lane — a keyboard-first project board

A fast, polished Kanban board built to show off frontend-engineering craft: fluid
drag-and-drop, a command palette, real keyboard UX, and a tasteful custom design system —
no backend required (state persists locally).

![stack](https://img.shields.io/badge/Next.js-14-black) ![ts](https://img.shields.io/badge/TypeScript-strict-blue) ![dnd](https://img.shields.io/badge/dnd--kit-drag%20%26%20drop-coral)

## Highlights

- **Drag & drop** — reorder cards and move them across lists with `@dnd-kit`, a lift
  overlay, and spring-animated reflow (Framer Motion `layout`).
- **Command palette (⌘K)** — fuzzy-search cards, create cards in any list, toggle theme,
  clear filters — fully arrow-key navigable.
- **Keyboard-first** — `⌘K` palette, `/` to focus search, `Enter`/`Space` to open a card,
  `Esc` to close; visible focus rings and ARIA roles throughout.
- **Card details** — priority, color-coded labels, due dates (with “Today / overdue”
  formatting), and notes, edited in an animated slide-over.
- **Search & priority filters**, **light/dark theme** (flash-free), responsive layout.
- **Local persistence** — Zustand + `localStorage`, with a hydration guard to avoid SSR
  mismatch and a "reset to sample data" command.

## Stack

Next.js 14 (App Router) · TypeScript (strict) · Tailwind CSS · `@dnd-kit` ·
Zustand · Framer Motion · lucide-react.

## Run it

```bash
corepack enable          # or: npm i -g pnpm
pnpm install
pnpm dev                 # http://localhost:3000
```

Build: `pnpm build && pnpm start`. Typecheck: `pnpm typecheck`.

## Keyboard shortcuts

| Key | Action |
|---|---|
| `⌘K` / `Ctrl+K` | Open the command palette |
| `/` | Focus search |
| `Enter` / `Space` | Open the focused card |
| `Esc` | Close palette / card |

## Architecture notes

- **State** lives in a single Zustand store (`lib/store.ts`): columns hold an ordered
  `cardIds[]`, cards are a normalized `Record<id, Card>`. Drag operations call
  `moveCard` (cross-list, insert-at-index) and `setColumnCards` (`arrayMove` reorder).
- **Drag-and-drop** uses one `DndContext` with a `SortableContext` per column.
  `onDragOver` handles cross-column moves; `onDragEnd` finalizes same-column order.
- **Filtering** never mutates order: each column renders a filtered view of its
  `cardIds`, while drag math always resolves indices against the full arrays — so search
  and reordering coexist without corrupting positions.
- **Design system** is token-driven: CSS variables in `app/globals.css` map to Tailwind
  utilities (`bg`, `surface`, `accent`, …), so light/dark is one class on `<html>`.

Part of a 7-project portfolio (this is the **frontend-engineer** piece).
