import { motion, useScroll, useSpring } from "framer-motion";
import { Cake, Moon, Music2, Sparkles, UtensilsCrossed, Wine, type LucideIcon } from "lucide-react";
import { useRef } from "react";
import { invitation } from "../config";
import type { ItineraryIcon } from "../types";
import { luxe } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

const ICONS: Record<ItineraryIcon, LucideIcon> = {
  champagne: Wine,
  dinner: UtensilsCrossed,
  toast: Sparkles,
  dance: Music2,
  cake: Cake,
  farewell: Moon,
};

const WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"];
const acts = (n: number) => (n === 1 ? "One Act" : `${WORDS[n - 1] ?? n} Acts`);

/** The running order on a vertical gold line that fills as you scroll. */
export function Itinerary() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.4 });

  return (
    <section id="evening" className="relative px-6 py-24 sm:px-10 sm:py-36">
      <SectionHeading
        numeral="II"
        kicker="The Evening"
        title={
          <>
            An Evening in <span className="italic text-gold-light">{acts(invitation.itinerary.length)}</span>
          </>
        }
        intro="From the first pour to the last dance, here is how the night unfolds."
      />

      <ol ref={ref} className="relative mx-auto mt-20 max-w-5xl">
        {/* the line, and the gold that pours down it */}
        <div aria-hidden className="absolute top-2 bottom-2 left-[1.375rem] w-px bg-gold/15 md:left-1/2 md:-translate-x-1/2" />
        <motion.div
          aria-hidden
          style={{ scaleY: fill }}
          className="absolute top-2 bottom-2 left-[1.375rem] w-px origin-top bg-gradient-to-b from-gold-light via-gold to-rose shadow-[0_0_12px_rgba(212,175,55,0.8)] md:left-1/2 md:-translate-x-1/2"
        />

        {invitation.itinerary.map((item, i) => {
          const Icon = ICONS[item.icon] ?? Sparkles;
          const right = i % 2 === 1;
          return (
            <li key={item.time + item.title} className="relative grid grid-cols-[2.75rem_1fr] gap-6 pb-16 last:pb-0 md:grid-cols-[1fr_4rem_1fr] md:gap-8 md:pb-24">
              {/* the marker */}
              <motion.div
                className="relative z-10 col-start-1 row-start-1 grid size-11 place-items-center rounded-full border border-gold/40 bg-obsidian md:col-start-2 md:mx-auto md:size-14"
                initial={{ scale: 0.6, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, margin: "0px 0px -30% 0px" }}
                transition={{ duration: 0.8, ease: luxe }}
              >
                <motion.span
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-gold/20"
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: [0, 1, 0.35] }}
                  viewport={{ once: true, margin: "0px 0px -30% 0px" }}
                  transition={{ duration: 1.6 }}
                />
                <Icon size={18} strokeWidth={1.3} className="relative text-gold-light" />
              </motion.div>

              {/* the act */}
              <motion.div
                className={`col-start-2 row-start-1 pt-1 ${right ? "md:col-start-3 md:text-left" : "md:col-start-1 md:text-right"}`}
                initial={{ opacity: 0, x: right ? 30 : -30, filter: "blur(6px)" }}
                whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                viewport={{ once: true, margin: "0px 0px -20% 0px" }}
                transition={{ duration: 1.1, ease: luxe }}
              >
                <p className="numerals font-serif text-3xl italic text-gold-light sm:text-4xl">{item.time}</p>
                <h3 className="mt-2 font-serif text-[1.75rem] leading-tight font-light text-cream sm:text-4xl">{item.title}</h3>
                <p className={`mt-3 max-w-sm text-[0.92rem] leading-relaxed text-cream/60 ${right ? "" : "md:ml-auto"}`}>{item.description}</p>
                <p className="micro mt-4 text-[0.52rem] text-gold/50">Act {["I", "II", "III", "IV", "V", "VI", "VII", "VIII"][i] ?? i + 1}</p>
              </motion.div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
