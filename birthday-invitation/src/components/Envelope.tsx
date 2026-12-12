import { motion, useAnimate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { invitation } from "../config";
import { glints } from "../lib/confetti";
import { eventTitle } from "../lib/format";
import { useAmbience } from "./AudioProvider";
import { GoldDust } from "./backdrop/GoldDust";
import { buttonClass } from "./ui/button";
import { Ornament, Sparkle } from "./ui/Ornament";
import { luxe } from "./ui/Reveal";
import { WaxSeal } from "./WaxSeal";

// The crack that splits the seal, in the seal's 200×200 box and as matching clip-paths.
const CRACK = [
  [104, 0], [92, 36], [110, 70], [94, 104], [112, 140], [96, 172], [106, 200],
] as const;
const crackPath = `M${CRACK.map(([x, y]) => `${x},${y}`).join(" L")}`;
const crackPct = CRACK.map(([x, y]) => `${x / 2}% ${y / 2}%`);
const LEFT_HALF = `polygon(-30% -30%, ${crackPct[0].split(" ")[0]} -30%, ${crackPct.join(", ")}, ${crackPct[crackPct.length - 1].split(" ")[0]} 130%, -30% 130%)`;
const RIGHT_HALF = `polygon(${crackPct[0].split(" ")[0]} -30%, 130% -30%, 130% 130%, ${crackPct[crackPct.length - 1].split(" ")[0]} 130%, ${[...crackPct].reverse().join(", ")})`;

const FLAP = "polygon(0 0, 100% 0, 50% 100%)";

interface Props {
  guest: string;
  onOpen: () => void;
}

/** Full-screen velvet envelope. Breaking the seal opens the flap, lifts the card and reveals the page. */
export function Envelope({ guest, onOpen }: Props) {
  const [scope, animate] = useAnimate();
  const [opening, setOpening] = useState(false);
  const reduce = useReducedMotion();
  const ambience = useAmbience();
  const sealRef = useRef<HTMLButtonElement>(null);

  // the envelope leans gently toward the pointer
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const tiltX = useSpring(rx, { stiffness: 70, damping: 14 });
  const tiltY = useSpring(ry, { stiffness: 70, damping: 14 });
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (opening || e.pointerType !== "mouse") return;
    const { innerWidth: w, innerHeight: h } = window;
    ry.set((e.clientX / w - 0.5) * 12);
    rx.set(-(e.clientY / h - 0.5) * 9);
  };

  // no scrolling the page underneath while the envelope is closed
  useEffect(() => {
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
    };
  }, []);

  async function open() {
    if (opening) return;
    setOpening(true);
    if (invitation.audio.playOnOpen) ambience.play();
    rx.set(0);
    ry.set(0);

    if (reduce) {
      onOpen();
      return;
    }

    // 1. the wax strains and a hairline crack runs through it
    await animate([
      ["[data-seal]", { scale: [1, 1.1, 0.96, 1.02] }, { duration: 0.55, ease: "easeInOut" }],
      ["[data-crack]", { pathLength: [0, 1], opacity: [0, 1] }, { duration: 0.3, at: "-0.22" }],
    ]);

    const rect = sealRef.current?.getBoundingClientRect();
    if (rect) glints(rect.left + rect.width / 2, rect.top + rect.height / 2, 44);

    // 2. the halves fall away, the flap lifts, the card rises
    await animate([
      ["[data-seal-left]", { x: -50, y: 190, rotate: -34, opacity: 0 }, { duration: 1.05, ease: [0.55, 0, 0.8, 0.3] }],
      ["[data-seal-right]", { x: 56, y: 205, rotate: 40, opacity: 0 }, { duration: 1.05, ease: [0.55, 0, 0.8, 0.3], at: "<" }],
      ["[data-crack]", { opacity: 0 }, { duration: 0.2, at: "<" }],
      ["[data-fade]", { opacity: 0, y: 12 }, { duration: 0.5, at: "<" }],
      ["[data-envelope]", { y: "22%" }, { duration: 1.6, ease: luxe, at: 0.15 }],
      ["[data-flap]", { rotateX: 90 }, { duration: 0.45, ease: [0.5, 0, 1, 0.6], at: 0.3 }],
      ["[data-flap-front]", { opacity: 0 }, { duration: 0.01 }],
      ["[data-flap]", { rotateX: 180 }, { duration: 0.55, ease: [0, 0.45, 0.4, 1] }],
      ["[data-flap]", { zIndex: 1 }, { duration: 0.01 }],
      ["[data-letter]", { y: "-66%" }, { duration: 1.25, ease: luxe }],
      ["[data-letter-glow]", { opacity: [0, 1, 0.6] }, { duration: 1.25, at: "<" }],
    ]);
    await new Promise((r) => setTimeout(r, 450));
    onOpen();
  }

  return (
    <motion.div
      ref={scope}
      role="dialog"
      aria-modal="true"
      aria-label={`Your invitation to ${eventTitle}`}
      onPointerMove={onPointerMove}
      className="velvet fixed inset-0 z-[150] flex flex-col items-center justify-center overflow-hidden px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      exit={{ opacity: 0, scale: 1.08, filter: "blur(12px)" }}
      transition={{ duration: 1.1, ease: luxe }}
    >
      <div aria-hidden className="noise pointer-events-none absolute inset-0 opacity-[0.09] mix-blend-overlay" />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[120vmin] w-[120vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.16),rgba(183,110,121,0.05)_40%,transparent_68%)]"
      />
      <GoldDust density={0.8} />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,transparent_50%,rgba(0,0,0,0.7))]" />

      <motion.div
        data-fade
        className="relative z-10 mb-[clamp(2.5rem,9vh,5rem)] text-center"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, delay: 0.3, ease: luxe }}
      >
        <p className="micro text-gold/85">By Invitation Only</p>
        <Ornament className="mx-auto mt-4" width={140} />
      </motion.div>

      {/* ── the envelope ── */}
      <motion.div
        data-envelope
        className="relative z-10 aspect-[1.48] w-[min(86vw,500px)]"
        style={{ rotateX: tiltX, rotateY: tiltY, transformPerspective: 1400 }}
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1.6, ease: luxe }}
      >
        <div className={`relative h-full w-full ${opening ? "" : "animate-float"}`}>
          {/* back panel with the foil liner peeking at the top */}
          <div className="absolute inset-0 rounded-[10px] shadow-[0_60px_120px_-30px_rgba(0,0,0,0.95),0_0_0_1px_rgba(212,175,55,0.18)]" />
          <div className="velvet absolute inset-0 overflow-hidden rounded-[10px]">
            <div className="liner absolute inset-x-0 top-0 h-[55%]" style={{ clipPath: FLAP }} />
          </div>

          {/* the card inside */}
          <motion.div
            data-letter
            className="paper absolute inset-x-[5.5%] top-[5%] z-[2] h-[90%] overflow-hidden rounded-[4px] shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.6)]"
          >
            <div className="absolute inset-[6px] rounded-[2px] border border-gold/50" />
            <div className="absolute inset-[10px] rounded-[1px] border border-gold/25" />
            <motion.div data-letter-glow className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_10%,rgba(255,240,200,0.9),transparent)] opacity-0" />
            <div className="relative flex flex-col items-center px-6 pt-[9%] text-center">
              <p className="micro text-[0.5rem] text-gold-deep sm:text-[0.6rem]">You are cordially invited</p>
              <p className="mt-2 font-serif text-[clamp(1.35rem,5.6vw,2.2rem)] leading-none font-medium italic text-ink">
                {eventTitle}
              </p>
              <p className="mt-2 font-serif text-[clamp(0.8rem,3vw,1.05rem)] text-ink/70">
                celebrating the {invitation.celebrant.milestone} Birthday
              </p>
              <div className="mt-3 flex items-center gap-2 text-gold">
                <span className="h-px w-8 bg-gold/60" />
                <Sparkle size={8} />
                <span className="h-px w-8 bg-gold/60" />
              </div>
            </div>
          </motion.div>

          {/* front pocket: left, right and bottom flaps */}
          <div className="pointer-events-none absolute inset-0 z-[3] overflow-hidden rounded-[10px]">
            <div className="face-left absolute inset-0" style={{ clipPath: "polygon(0 0, 50% 55%, 0 100%)" }} />
            <div className="face-right absolute inset-0" style={{ clipPath: "polygon(100% 0, 50% 55%, 100% 100%)" }} />
            <div className="face-bottom absolute inset-0" style={{ clipPath: "polygon(0 100%, 50% 49%, 100% 100%)" }} />
            <div className="noise absolute inset-0 opacity-[0.08] mix-blend-overlay" />
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <path d="M0 100 L50 49 L100 100" fill="none" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <rect x="0" y="0" width="100" height="100" fill="none" stroke="#d4af37" strokeOpacity="0.25" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            </svg>
            <div className="absolute inset-x-0 bottom-[6%] text-center">
              <p className="micro text-[0.5rem] text-gold/70 sm:text-[0.58rem]">{guest ? "Reserved for" : "Private & Personal"}</p>
              <p className="mt-1 truncate px-10 font-serif text-[clamp(1rem,4.2vw,1.5rem)] italic text-cream/90">
                {guest || "For You"}
              </p>
            </div>
          </div>

          {/* top flap */}
          <motion.div
            data-flap
            className="absolute inset-x-0 top-0 z-[4] h-[57%] drop-shadow-[0_10px_12px_rgba(0,0,0,0.55)]"
            style={{ transformOrigin: "50% 0%", transformPerspective: 1400 }}
          >
            <div className="liner absolute inset-0" style={{ clipPath: FLAP }} />
            <div data-flap-front className="absolute inset-0" style={{ clipPath: FLAP }}>
              <div className="face-flap absolute inset-0" />
              <div className="noise absolute inset-0 opacity-[0.08] mix-blend-overlay" />
              <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                <path d="M0 0 L50 100 L100 0" fill="none" stroke="#f3e5ab" strokeOpacity="0.55" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
              </svg>
            </div>
          </motion.div>

          {/* the seal */}
          <div className="absolute left-1/2 top-[56%] z-[5] -translate-x-1/2 -translate-y-1/2">
            <motion.button
              ref={sealRef}
              data-seal
              type="button"
              onClick={open}
              disabled={opening}
              aria-label="Break the seal and open your invitation"
              className="relative block size-[clamp(4.5rem,21vw,7rem)] rounded-full transition-transform duration-500 hover:scale-[1.04] disabled:cursor-default"
            >
              {!opening && <span aria-hidden className="absolute inset-[8%] animate-ping-slow rounded-full border border-gold/40" />}
              <motion.span data-seal-left className="absolute inset-0 block" style={{ clipPath: LEFT_HALF }}>
                <WaxSeal className="h-full w-full" />
              </motion.span>
              <motion.span data-seal-right className="absolute inset-0 block" style={{ clipPath: RIGHT_HALF }}>
                <WaxSeal className="h-full w-full" />
              </motion.span>
              <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" viewBox="0 0 200 200" aria-hidden>
                <motion.path
                  data-crack
                  d={crackPath}
                  fill="none"
                  stroke="#fff7dc"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  style={{ filter: "drop-shadow(0 0 4px rgba(255,236,170,0.95))" }}
                  initial={{ pathLength: 0, opacity: 0 }}
                />
              </svg>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* ── call to action ── */}
      <motion.div
        data-fade
        className="relative z-10 mt-[clamp(2.5rem,9vh,5rem)] flex flex-col items-center gap-4 text-center"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, delay: 0.7, ease: luxe }}
      >
        <button type="button" onClick={open} disabled={opening} autoFocus className={buttonClass("gold", "animate-glow")}>
          <Sparkle size={10} />
          Open Invitation
        </button>
        <p className="micro text-[0.58rem] text-cream/40">or break the seal</p>
      </motion.div>
    </motion.div>
  );
}
