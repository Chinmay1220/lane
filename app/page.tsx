"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Background } from "@/components/Background";
import { Board } from "@/components/Board";
import { CardModal } from "@/components/CardModal";
import { CommandPalette } from "@/components/CommandPalette";
import { Toolbar } from "@/components/Toolbar";
import { useBoard } from "@/lib/store";

export default function Page() {
  const hasHydrated = useBoard((s) => s.hasHydrated);
  const [openCardId, setOpenCardId] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const openCard = useCallback((id: string) => setOpenCardId(id), []);

  // global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA"].includes(target.tagName) || target.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
        return;
      }
      if (e.key === "/" && !typing) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="grain flex h-screen flex-col">
      <Background />
      <Toolbar ref={searchRef} onOpenPalette={() => setPaletteOpen(true)} />

      <main className="min-h-0 flex-1">
        {hasHydrated ? (
          <Board onOpenCard={openCard} />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-subtle">Loading board…</div>
        )}
      </main>

      <CardModal cardId={openCardId} onClose={() => setOpenCardId(null)} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenCard={openCard}
      />
    </div>
  );
}
