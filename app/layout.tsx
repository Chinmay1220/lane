import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lane — a keyboard-first project board",
  description:
    "A fast, keyboard-first Kanban board. Drag, drop, and command-palette your way through work.",
};

// Set the theme class before paint to avoid a flash of the wrong theme.
const themeInit = `
(function () {
  try {
    var t = localStorage.getItem('lane.theme');
    if (!t) t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    if (t === 'dark') document.documentElement.classList.add('dark');
  } catch (e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
