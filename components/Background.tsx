"use client";

/** Animated aurora mesh + vignette. Sits fixed behind everything (-z-10).
 *  Pure CSS blobs (blurred, slowly drifting) tinted with the accent palette. */
export function Background() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* base wash */}
      <div className="absolute inset-0 bg-bg" />

      {/* drifting color blobs */}
      <div
        className="absolute -left-[10%] -top-[15%] h-[55vmax] w-[55vmax] animate-aurora-slow rounded-full opacity-50 blur-[90px]"
        style={{
          background:
            "radial-gradient(circle at center, rgb(var(--accent) / 0.55), transparent 60%)",
        }}
      />
      <div
        className="absolute -right-[15%] top-[5%] h-[50vmax] w-[50vmax] animate-aurora-mid rounded-full opacity-45 blur-[100px]"
        style={{
          background:
            "radial-gradient(circle at center, rgb(var(--accent-2) / 0.5), transparent 60%)",
        }}
      />
      <div
        className="absolute bottom-[-20%] left-[25%] h-[45vmax] w-[45vmax] animate-aurora-slow rounded-full opacity-40 blur-[110px]"
        style={{
          background: "radial-gradient(circle at center, rgb(20 184 166 / 0.4), transparent 60%)",
        }}
      />

      {/* subtle top vignette so the header reads cleanly */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 80% at 50% -10%, transparent 40%, rgb(var(--bg) / 0.6) 100%)",
        }}
      />
    </div>
  );
}
