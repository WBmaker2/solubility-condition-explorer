type IconName = "flask" | "book" | "history" | "lock" | "arrow" | "folder" | "notebook";

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  if (name === "flask") return <svg {...common}><path d="M9 3h6M10 3v6l-5 8.2A2.5 2.5 0 0 0 7.1 21h9.8a2.5 2.5 0 0 0 2.1-3.8L14 9V3" /><path d="M8.2 15h7.6M10 12.6h4" /></svg>;
  if (name === "book") return <svg {...common}><path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h4.5a2 2 0 0 1 1.5.7V20a2 2 0 0 0-1.5-.7H6A2.5 2.5 0 0 0 3.5 22Z" /><path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-4.5a2 2 0 0 0-1.5.7V20a2 2 0 0 1 1.5-.7H18a2.5 2.5 0 0 1 2.5 2Z" /></svg>;
  if (name === "history") return <svg {...common}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5M12 7v5l3 2" /></svg>;
  if (name === "lock") return <svg {...common}><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>;
  if (name === "arrow") return <svg {...common}><path d="M20 12H4M10 6l-6 6 6 6" /></svg>;
  if (name === "folder") return <svg {...common}><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5Z" /></svg>;
  return <svg {...common}><path d="M6 3h10a2 2 0 0 1 2 2v16l-6-3-6 3V5a2 2 0 0 1 2-2Z" /><path d="M9 8h6M9 12h6" /></svg>;
}
