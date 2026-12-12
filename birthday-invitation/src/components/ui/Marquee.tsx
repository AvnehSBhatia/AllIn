import { Fragment } from "react";
import { Sparkle } from "./Ornament";

/** An editorial ticker of the evening's motifs. */
export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-gold/15 bg-obsidian/40 py-5 sm:py-7" aria-hidden>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-obsidian to-transparent sm:w-40" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-obsidian to-transparent sm:w-40" />
      <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap sm:gap-12">
        {row.map((item, i) => (
          <Fragment key={i}>
            <span
              className={
                i % 2 === 0
                  ? "font-serif text-3xl font-light italic text-cream/85 sm:text-5xl"
                  : "font-serif text-3xl font-medium uppercase tracking-[0.12em] text-transparent [-webkit-text-stroke:0.6px_rgba(212,175,55,0.85)] sm:text-5xl"
              }
            >
              {item}
            </span>
            <Sparkle className="shrink-0 text-gold/70" size={12} />
          </Fragment>
        ))}
      </div>
    </div>
  );
}
