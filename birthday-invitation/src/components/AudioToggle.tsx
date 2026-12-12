import { AnimatePresence, motion } from "framer-motion";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { invitation } from "../config";
import { ornament } from "../lib/format";
import { useAmbience } from "./AudioProvider";
import { luxe } from "./ui/Reveal";

/** A little spinning record in the corner: tap for the lounge music. Silent until tapped. */
export function AudioToggle() {
  const { playing, toggle, supported } = useAmbience();
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setHint(false), 6000);
    return () => clearTimeout(t);
  }, []);

  if (!supported) return null;

  return (
    <motion.div
      className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-[120] flex items-center gap-3"
      initial={{ opacity: 0, scale: 0.6, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1, delay: 1.6, ease: luxe }}
    >
      <AnimatePresence>
        {(hint || playing) && (
          <motion.span
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            transition={{ duration: 0.6, ease: luxe }}
            className="glass gold-border micro pointer-events-none hidden rounded-full px-4 py-2 text-[0.55rem] text-cream/80 sm:block"
          >
            {playing ? `Now playing · ${invitation.audio.label}` : "Tap for music"}
          </motion.span>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => {
          setHint(false);
          toggle();
        }}
        aria-pressed={playing}
        aria-label={playing ? "Pause the music" : "Play the music"}
        className="group relative size-12 rounded-full shadow-[0_14px_40px_-8px_rgba(0,0,0,0.9),0_0_0_1px_rgba(212,175,55,0.35)] transition-transform duration-500 hover:scale-105 sm:size-16"
      >
        {/* the record */}
        <span
          className="absolute inset-0 animate-vinyl rounded-full bg-[repeating-radial-gradient(circle_at_center,#0d0d0f_0_1.5px,#1d1c21_1.5px_3px)]"
          style={{ animationPlayState: playing ? "running" : "paused" }}
        >
          <span className="bg-foil absolute inset-[31%] grid place-items-center rounded-full font-serif text-[0.7rem] font-semibold italic text-obsidian">
            {ornament(invitation.celebrant.monogram).slice(0, 2) || "✦"}
          </span>
          <span className="absolute top-1/2 left-1/2 size-1 -translate-1/2 rounded-full bg-obsidian" />
        </span>
        {/* light catching the grooves; stays still while the record turns */}
        <span className="pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_200deg,transparent_0deg,rgba(255,240,200,0.22)_30deg,transparent_70deg,transparent_180deg,rgba(255,240,200,0.14)_210deg,transparent_250deg)]" />
        <span className="absolute -top-1 -right-1 grid size-6 place-items-center rounded-full border border-gold/50 bg-obsidian text-gold-light">
          {playing ? <Volume2 size={12} strokeWidth={1.6} /> : <VolumeX size={12} strokeWidth={1.6} />}
        </span>
        {playing && <span aria-hidden className="absolute inset-0 animate-ping-slow rounded-full border border-gold/40" />}
      </button>
    </motion.div>
  );
}
