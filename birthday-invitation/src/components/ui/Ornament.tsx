import { useId } from "react";

/** A hairline flourish: line, diamond, line. */
export function Ornament({ className = "", width = 180 }: { className?: string; width?: number }) {
  const id = `orn${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg className={className} width={width} height="14" viewBox="0 0 180 14" fill="none" aria-hidden>
      <defs>
        <linearGradient id={`${id}l`} gradientUnits="userSpaceOnUse" x1="0" y1="7" x2="72" y2="7">
          <stop offset="0" stopColor="#d4af37" stopOpacity="0" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
        <linearGradient id={`${id}r`} gradientUnits="userSpaceOnUse" x1="180" y1="7" x2="108" y2="7">
          <stop offset="0" stopColor="#d4af37" stopOpacity="0" />
          <stop offset="1" stopColor="#d4af37" />
        </linearGradient>
      </defs>
      <path d="M0 7h72" stroke={`url(#${id}l)`} strokeWidth="0.75" />
      <path d="M108 7h72" stroke={`url(#${id}r)`} strokeWidth="0.75" />
      <circle cx="76" cy="7" r="1.2" fill="#d4af37" />
      <circle cx="104" cy="7" r="1.2" fill="#d4af37" />
      <path d="M90 1l5 6-5 6-5-6z" stroke="#d4af37" strokeWidth="0.75" />
      <path d="M90 4.2l2.4 2.8L90 9.8 87.6 7z" fill="#f3e5ab" />
    </svg>
  );
}

/** Four-point sparkle used as a bullet and separator. */
export function Sparkle({ className = "", size = 10 }: { className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 10 10" aria-hidden>
      <path d="M5 0c.4 2.6 1.4 4.2 5 5-3.6.8-4.6 2.4-5 5-.4-2.6-1.4-4.2-5-5 3.6-.8 4.6-2.4 5-5z" fill="currentColor" />
    </svg>
  );
}
