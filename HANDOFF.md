# Lane — Handoff / Continue-Here Guide

> Read this first if you're picking up the project (e.g. in Codex).

## What Lane is
A **keyboard-first Kanban project board** — a frontend-engineering showcase. Drag-and-drop
across lists, command palette, card details, search/filter, light/dark, local persistence.
No backend (state lives in `localStorage`).

Portfolio role: the **frontend-engineer** piece.

## Stack
Next.js 14 (App Router) · TypeScript (strict) · Tailwind · **@dnd-kit** · **Zustand** ·
Framer Motion · lucide-react.

## Layout
```
app/                layout, globals.css (tokens), page (shell + ⌘K + hydration guard)
components/         Board (DndContext), Column, CardItem, CardModal, CommandPalette, Toolbar
lib/               store.ts (Zustand + persist), types.ts, seed.ts, useTheme.ts, cn.ts
```
- Columns hold an ordered `cardIds[]`; cards are a normalized `Record<id, Card>`.
- Drag: one `DndContext`; `onDragOver` does cross-column moves, `onDragEnd` finalizes order
  (`arrayMove`). Filtering never mutates order — drag math resolves indices against full arrays.

## How to run (Windows — IMPORTANT gotchas)
> **`npm` is broken on this machine** ("Exit handler never called!"). Use **pnpm via corepack**,
> and pass **`NODE_OPTIONS=--use-system-ca`** (TLS-intercepting proxy + `next/font` fetches).
> `corepack enable` fails on perms — invoke pnpm directly as below.
```bash
NODE_OPTIONS=--use-system-ca corepack pnpm@9.12.0 install
NODE_OPTIONS=--use-system-ca corepack pnpm@9.12.0 run typecheck
NODE_OPTIONS=--use-system-ca corepack pnpm@9.12.0 run build
PORT=3005 NODE_OPTIONS=--use-system-ca corepack pnpm@9.12.0 dev   # http://localhost:3005
```
> After a build, verify CSS rendered: grep `.next/static/css/*.css` for a token + a utility
> (dev injects CSS via JS, so page-source scans are false negatives).

## Status
Complete and verified (typecheck + build pass; CSS tokens/utilities confirmed). Uses a clean
token-driven design system (currently the original cool palette — could be re-skinned to the
shared "Larder" warm theme used by Sift/AgentDeck for portfolio consistency).

## Shortcuts
`⌘K`/`Ctrl+K` palette · `/` focus search · `Enter`/`Space` open card · `Esc` close.

## Ideas next
Re-skin to the Larder theme; add per-board switching; export/import JSON; a few component tests.
