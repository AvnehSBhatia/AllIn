import { motion } from "framer-motion";
import { useId } from "react";
import type { LookIllustration as Kind } from "../types";

const ring = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0`;

// pearls along a necklace curve
const PEARLS = Array.from({ length: 17 }, (_, i) => {
  const t = i / 16;
  const x = (1 - t) ** 2 * 22 + 2 * (1 - t) * t * 60 + t ** 2 * 98;
  const y = (1 - t) ** 2 * 30 + 2 * (1 - t) * t * 150 + t ** 2 * 30;
  return ring(x, y, 3.1);
});

const ART: Record<Kind, string[]> = {
  gown: [
    "M60 18 V14 C60 9 66 9 66 13",
    "M40 25 L60 17 L80 25",
    "M45 24 L54 42",
    "M75 24 L66 42",
    "M54 42 Q60 38 66 42 L64 64 Q60 66 56 64 Z",
    "M56 64 C 50 92, 38 122, 24 148",
    "M64 64 C 70 92, 82 122, 96 148",
    "M24 148 Q 60 160 96 148",
    "M60 68 C 58 98, 53 126, 50 152",
    "M61 68 C 66 100, 72 126, 76 151",
    "M57 46 Q60 52 63 46",
  ],
  tuxedo: [
    "M18 46 Q38 28 52 26",
    "M102 46 Q82 28 68 26",
    "M18 46 L22 150",
    "M102 46 L98 150",
    "M52 26 L58 66 L42 108",
    "M68 26 L62 66 L78 108",
    "M55 31 L39 23 Q35 34 39 45 L55 37 Z",
    "M65 31 L81 23 Q85 34 81 45 L65 37 Z",
    "M55 30 h10 v8 h-10 Z",
    ring(60, 76, 1.6),
    ring(60, 90, 1.6),
    ring(60, 104, 1.6),
    "M80 92 l10 -4 l2 7 l-12 0 Z",
    "M26 132 h12",
    "M82 132 h12",
  ],
  jewels: [
    ...PEARLS,
    "M60 96 L69 108 L60 132 L51 108 Z",
    "M51 108 L69 108",
    "M55 108 L60 96 L65 108",
    "M55 108 L60 132 L65 108",
    "M92 52 l2 6 6 2 -6 2 -2 6 -2 -6 -6 -2 6 -2 z",
    "M24 70 l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4 z",
  ],
  mood: [
    "M26 52 Q60 98 94 52",
    "M26 52 Q60 60 94 52 Q60 44 26 52",
    "M60 76 L60 128",
    "M38 134 Q60 126 82 134 Q60 141 38 134",
    ring(50, 62, 1.6),
    ring(62, 66, 1.3),
    ring(70, 60, 1.8),
    ring(57, 38, 1.6),
    ring(66, 28, 2.2),
    ring(54, 16, 1.4),
    "M96 26 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z",
    "M20 92 l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4 z",
  ],
};

/** Fine gold line drawings for the lookbook cards; they draw themselves on when seen. */
export function LookIllustration({ kind, className = "" }: { kind: Kind; className?: string }) {
  const id = `look${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 120 165" className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="165">
          <stop offset="0" stopColor="#f6e8b4" />
          <stop offset="0.5" stopColor="#d4af37" />
          <stop offset="1" stopColor="#e8c3b9" />
        </linearGradient>
      </defs>
      {ART[kind].map((d, i) => (
        <motion.path
          key={i}
          d={d}
          stroke={`url(#${id})`}
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ duration: 1.8, delay: 0.2 + i * 0.06, ease: [0.65, 0, 0.35, 1] }}
        />
      ))}
    </svg>
  );
}
