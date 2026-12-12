import { motion } from "framer-motion";
import { invitation } from "../config";
import { ornament, romanYear } from "../lib/format";
import { Sparkle } from "./ui/Ornament";

const BUBBLES = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 11) % 92 + 4}%`,
  size: 3 + ((i * 7) % 6),
  dur: `${7 + ((i * 13) % 7)}s`,
  delay: `${-((i * 1.7) % 9)}s`,
  drift: `${((i % 5) - 2) * 6}px`,
}));

const FRAME = "bg-[linear-gradient(160deg,#f3e5ab,#d4af37_28%,#8c6a1c_58%,#e8c3b9_84%,#f3e5ab)]";

function Artwork() {
  const monogram = ornament(invitation.celebrant.monogram) || "✦";
  return (
    <div className="velvet absolute inset-0">
      {/* art-deco sunburst rising from below */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 500" preserveAspectRatio="xMidYMax slice" aria-hidden>
        {Array.from({ length: 23 }, (_, i) => {
          const a = Math.PI + (i + 1) * (Math.PI / 24);
          return (
            <line key={i} x1="200" y1="520" x2={200 + Math.cos(a) * 700} y2={520 + Math.sin(a) * 700} stroke="#d4af37" strokeOpacity={i % 2 ? 0.07 : 0.14} strokeWidth="1" />
          );
        })}
        <circle cx="200" cy="520" r="150" fill="none" stroke="#d4af37" strokeOpacity="0.18" />
        <circle cx="200" cy="520" r="230" fill="none" stroke="#d4af37" strokeOpacity="0.1" />
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(60%_42%_at_50%_42%,rgba(212,175,55,0.24),transparent_70%)]" />

      {/* champagne bubbles */}
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className="absolute bottom-0 animate-bubble rounded-full border border-gold-light/50 bg-gold-light/10"
          style={{ left: b.left, width: b.size, height: b.size, animationDelay: b.delay, ["--dur" as string]: b.dur, ["--drift" as string]: b.drift }}
        />
      ))}

      <div className="absolute inset-0 flex flex-col items-center justify-center pt-[12%]">
        <Sparkle className="text-gold/80" size={14} />
        <span className="text-foil mt-3 font-serif text-[clamp(6rem,30vw,11rem)] leading-[0.85] font-light italic">{monogram}</span>
        <span className="micro mt-5 text-[0.55rem] text-gold/80">{romanYear}</span>
      </div>

      {/* a satin sheen passing over */}
      <motion.div
        aria-hidden
        className="absolute inset-y-0 -left-1/2 w-1/2 bg-[linear-gradient(100deg,transparent,rgba(255,245,215,0.12),transparent)]"
        animate={{ x: ["0%", "400%"] }}
        transition={{ duration: 5.5, repeat: Infinity, repeatDelay: 3, ease: "easeInOut" }}
      />
    </div>
  );
}

function Badge() {
  const text = `✦ The ${ornament(invitation.celebrant.milestone)} Birthday ✦ A ${invitation.event.word} ✦ ${romanYear} `.toUpperCase();
  return (
    <div aria-hidden className="absolute -right-5 -top-3 size-[6.5rem] sm:-right-8 sm:size-[8.5rem] lg:-right-12 lg:size-[9.5rem]">
      <div className="absolute inset-0 rounded-full bg-obsidian/85 shadow-[0_10px_40px_rgba(0,0,0,0.6)] backdrop-blur-md" />
      <div className="gold-border absolute inset-0 rounded-full" />
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full animate-spin-slow">
        <defs>
          <path id="badge-circle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
        </defs>
        <text fontFamily="Montserrat, sans-serif" fontSize="7.2" fontWeight="500" fill="#f3e5ab" letterSpacing="1.5">
          <textPath href="#badge-circle" textLength={2 * Math.PI * 44 - 2} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-foil font-serif text-3xl italic sm:text-4xl">{ornament(invitation.celebrant.milestoneNumber)}</span>
      </div>
    </div>
  );
}

/** The gold arch: a portrait if one is set in the config, otherwise a champagne-and-sunburst artwork. */
export function Portrait() {
  const { src, alt } = invitation.portrait;
  return (
    <div className="relative w-[min(66vw,300px)] sm:w-[min(52vw,340px)] lg:w-[min(34vw,430px)]">
      <div className={`rounded-t-full p-px ${FRAME} shadow-[0_50px_120px_-40px_rgba(212,175,55,0.45)]`}>
        <div className="rounded-t-full bg-obsidian p-[6px] sm:p-[9px]">
          <div className={`rounded-t-full p-px ${FRAME}`}>
            <div className="relative aspect-[4/5] overflow-hidden rounded-t-full">
              {src ? (
                <>
                  <motion.img
                    src={src}
                    alt={alt}
                    className="absolute inset-0 h-full w-full object-cover"
                    initial={{ scale: 1.12 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 6, ease: "easeOut" }}
                  />
                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(11,11,13,0.6)),radial-gradient(80%_60%_at_50%_30%,transparent,rgba(11,11,13,0.25))]" />
                </>
              ) : (
                <Artwork />
              )}
              <div className="noise pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" />
            </div>
          </div>
        </div>
      </div>
      <Badge />
    </div>
  );
}
