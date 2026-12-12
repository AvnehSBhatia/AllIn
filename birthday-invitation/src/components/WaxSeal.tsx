import { useId, useMemo } from "react";
import { invitation } from "../config";
import { ornament, romanYear } from "../lib/format";

/** Small seeded PRNG so the wax spreads the same way on every render. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An irregular, smooth closed blob (Catmull-Rom through jittered points on a circle). */
function blobPath(r: number, points: number, seed: number, amp: number) {
  const rand = mulberry32(seed);
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const bulge = rand() < 0.18 ? 0.07 : 0;
    const rr = r * (1 + (rand() - 0.5) * amp + bulge);
    return [100 + rr * Math.cos(a), 100 + rr * Math.sin(a)] as const;
  });
  const at = (i: number) => pts[(i + points) % points];
  let d = `M${at(0)[0].toFixed(2)},${at(0)[1].toFixed(2)}`;
  for (let i = 0; i < points; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(2)},${c1[1].toFixed(2)} ${c2[0].toFixed(2)},${c2[1].toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`;
  }
  return `${d}Z`;
}

const OUTER = blobPath(88, 22, 7, 0.09);
const RIDGE = blobPath(77, 18, 19, 0.05);

interface Props {
  className?: string;
  /** Replace the monogram, e.g. with "✦" for a generic seal. */
  mark?: string;
  ring?: string;
}

/** A champagne-gold wax seal with a pressed monogram and an engraved ring of text. */
export function WaxSeal({ className = "", mark, ring }: Props) {
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `seal${raw}${name}`;
  const letters = mark ?? (ornament(invitation.celebrant.monogram) || "✦");
  const monoSize = letters.length === 1 ? 84 : letters.length === 2 ? 62 : 46;
  const ringText = useMemo(
    () =>
      ring ??
      [ornament(invitation.celebrant.name), `The ${ornament(invitation.celebrant.milestone)}`, romanYear]
        .filter(Boolean)
        .join("  ✦  ")
        .toUpperCase() + "  ✦  ",
    [ring],
  );

  return (
    <svg viewBox="0 0 200 200" className={`overflow-visible ${className}`} aria-hidden>
      <defs>
        <radialGradient id={id("wax")} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#fff4d2" />
          <stop offset="0.16" stopColor="#f0d482" />
          <stop offset="0.38" stopColor="#d4af37" />
          <stop offset="0.62" stopColor="#b3873a" />
          <stop offset="0.84" stopColor="#86593b" />
          <stop offset="1" stopColor="#4c301b" />
        </radialGradient>
        <radialGradient id={id("well")} cx="42%" cy="38%" r="72%">
          <stop offset="0" stopColor="#e3c46f" />
          <stop offset="0.55" stopColor="#c39a3a" />
          <stop offset="1" stopColor="#8e6427" />
        </radialGradient>
        <linearGradient id={id("rim")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6d6" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#fff6d6" stopOpacity="0" />
          <stop offset="1" stopColor="#3c230c" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id={id("press")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a2e0e" stopOpacity="0.8" />
          <stop offset="0.5" stopColor="#4a2e0e" stopOpacity="0" />
          <stop offset="1" stopColor="#fff1c8" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id={id("mono")} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#c99b39" />
          <stop offset="1" stopColor="#7f5a1e" />
        </linearGradient>
        <filter id={id("shadow")} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#000" floodOpacity="0.6" />
        </filter>
        <path id={id("ring")} d="M100,100 m-71,0 a71,71 0 1,1 142,0 a71,71 0 1,1 -142,0" />
      </defs>

      {/* the wax */}
      <path d={OUTER} fill={`url(#${id("wax")})`} filter={`url(#${id("shadow")})`} />
      <path d={OUTER} fill="none" stroke={`url(#${id("rim")})`} strokeWidth="2.4" />
      <path d={RIDGE} fill="none" stroke="#5a3a14" strokeOpacity="0.22" strokeWidth="1.2" />

      {/* engraved ring of text */}
      <text fontFamily="Montserrat, sans-serif" fontSize="8.6" fontWeight="600" fill="#5c3c14" fillOpacity="0.7">
        <textPath href={`#${id("ring")}`} textLength={2 * Math.PI * 71 - 4} lengthAdjust="spacing">
          {ringText}
        </textPath>
      </text>
      <text fontFamily="Montserrat, sans-serif" fontSize="8.6" fontWeight="600" fill="#fff2c9" fillOpacity="0.35" transform="translate(-0.6,-0.6)">
        <textPath href={`#${id("ring")}`} textLength={2 * Math.PI * 71 - 4} lengthAdjust="spacing">
          {ringText}
        </textPath>
      </text>

      {/* the pressed well and its beaded edge */}
      <circle cx="100" cy="100" r="60" fill={`url(#${id("well")})`} />
      <circle cx="100" cy="100" r="60" fill="none" stroke={`url(#${id("press")})`} strokeWidth="3.2" />
      <circle cx="100" cy="100" r="53" fill="none" stroke="#5a3a12" strokeOpacity="0.5" strokeWidth="1.6" strokeDasharray="0.1 5.2" strokeLinecap="round" />

      {/* embossed monogram: highlight, shadow, face */}
      {[
        { dx: -1.1, dy: -1.1, fill: "#fff3cf", opacity: 0.6 },
        { dx: 1.4, dy: 1.8, fill: "#3a230a", opacity: 0.55 },
        { dx: 0, dy: 0, fill: `url(#${id("mono")})`, opacity: 1 },
      ].map((layer, i) => (
        <text
          key={i}
          x={100 + layer.dx}
          y={104 + layer.dy}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Cormorant Garamond', Garamond, serif"
          fontStyle="italic"
          fontWeight="600"
          fontSize={monoSize}
          fill={layer.fill}
          fillOpacity={layer.opacity}
        >
          {letters}
        </text>
      ))}
      <path d="M100 58l1.6 3.4 3.4 1.6-3.4 1.6L100 68l-1.6-3.4-3.4-1.6 3.4-1.6z" fill="#6b4716" fillOpacity="0.55" />
      <path d="M100 132l1.6 3.4 3.4 1.6-3.4 1.6L100 142l-1.6-3.4-3.4-1.6 3.4-1.6z" fill="#6b4716" fillOpacity="0.55" />
    </svg>
  );
}
