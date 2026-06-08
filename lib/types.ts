export type Priority = "low" | "medium" | "high";

export interface Card {
  id: string;
  title: string;
  notes?: string;
  priority: Priority;
  labels: string[];
  due?: string | null; // ISO date (yyyy-mm-dd) or null
  createdAt: number;
}

export interface Column {
  id: string;
  title: string;
  cardIds: string[];
}

export interface BoardData {
  columns: Column[];
  cards: Record<string, Card>;
}

export const PRIORITY_META: Record<Priority, { label: string; dot: string; chip: string }> = {
  low: { label: "Low", dot: "bg-emerald-500", chip: "text-emerald-600 dark:text-emerald-400" },
  medium: { label: "Medium", dot: "bg-amber-500", chip: "text-amber-600 dark:text-amber-400" },
  high: { label: "High", dot: "bg-rose-500", chip: "text-rose-600 dark:text-rose-400" },
};

// A small fixed palette of label colors keyed by label name hash.
export const LABEL_COLORS = [
  "bg-sky-500/15 text-sky-600 dark:text-sky-300 ring-sky-500/20",
  "bg-violet-500/15 text-violet-600 dark:text-violet-300 ring-violet-500/20",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 ring-emerald-500/20",
  "bg-amber-500/15 text-amber-600 dark:text-amber-300 ring-amber-500/20",
  "bg-pink-500/15 text-pink-600 dark:text-pink-300 ring-pink-500/20",
  "bg-teal-500/15 text-teal-600 dark:text-teal-300 ring-teal-500/20",
];

export function labelColor(label: string): string {
  let h = 0;
  for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) >>> 0;
  return LABEL_COLORS[h % LABEL_COLORS.length];
}
