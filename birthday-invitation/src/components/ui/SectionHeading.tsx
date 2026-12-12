import type { ReactNode } from "react";
import { Ornament } from "./Ornament";
import { Reveal } from "./Reveal";

interface Props {
  numeral: string;
  kicker: string;
  title: ReactNode;
  intro?: ReactNode;
}

export function SectionHeading({ numeral, kicker, title, intro }: Props) {
  return (
    <div className="mx-auto max-w-3xl text-center">
      <Reveal>
        <p className="micro flex items-center justify-center gap-4 text-gold">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold/70 sm:w-14" />
          <span>
            {numeral} <span className="mx-1.5 text-gold/50">·</span> {kicker}
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold/70 sm:w-14" />
        </p>
      </Reveal>
      <Reveal delay={0.08}>
        <h2 className="mt-6 font-serif text-[2.75rem] leading-[1.02] font-light tracking-[-0.01em] text-cream sm:text-6xl lg:text-7xl">
          {title}
        </h2>
      </Reveal>
      {intro && (
        <Reveal delay={0.16}>
          <p className="mx-auto mt-6 max-w-xl text-[0.95rem] leading-relaxed text-cream/65">{intro}</p>
        </Reveal>
      )}
      <Reveal delay={0.22}>
        <Ornament className="mx-auto mt-8" />
      </Reveal>
    </div>
  );
}
