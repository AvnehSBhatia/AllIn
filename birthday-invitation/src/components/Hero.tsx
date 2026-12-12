import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { useRef } from "react";
import { invitation } from "../config";
import { eventTitle, ornament, when } from "../lib/format";
import { Countdown } from "./Countdown";
import { Portrait } from "./Portrait";
import { buttonClass } from "./ui/button";
import { Sparkle } from "./ui/Ornament";
import { luxe } from "./ui/Reveal";

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.13, delayChildren: 0.2 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 34, filter: "blur(8px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.4, ease: luxe } },
};

/**
 * One grid, two compositions. Phones read like a magazine cover: the name, the arch, then "Soirée"
 * laid over the foot of the arch. Wide screens put the type on the left and the arch on the right.
 */
const GRID =
  "grid [grid-template-areas:'label'_'name'_'portrait'_'word'_'rest'] " +
  "lg:grid-cols-[1.08fr_0.92fr] lg:grid-rows-[1fr_auto_auto_auto_auto_1fr] " +
  "lg:[grid-template-areas:'._portrait'_'label_portrait'_'name_portrait'_'word_portrait'_'rest_portrait'_'._portrait']";

export function Hero({ revealed }: { revealed: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const numeralY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const archY = useTransform(scrollYProgress, [0, 1], ["0%", "-6%"]);
  const { celebrant, event } = invitation;

  return (
    <section id="top" ref={ref} className="relative overflow-hidden pt-24 pb-24 sm:pt-28 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-24">
      <h1 className="sr-only">
        {eventTitle}: celebrating the {celebrant.milestone} Birthday, {when.weekday}, {when.month} {when.day}, {when.year}
      </h1>

      {/* the milestone, enormous and engraved, drifting behind everything */}
      <motion.div
        aria-hidden
        style={{ y: numeralY }}
        className="pointer-events-none absolute inset-x-0 top-[4%] select-none text-center font-serif text-[clamp(18rem,78vw,44rem)] leading-none font-light text-transparent [-webkit-text-stroke:1px_rgba(212,175,55,0.2)] lg:top-[-4%] lg:text-[min(56rem,64vw)] lg:[-webkit-text-stroke:1px_rgba(212,175,55,0.11)]"
      >
        {ornament(celebrant.milestoneNumber)}
      </motion.div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate={revealed ? "show" : "hidden"}
        className={`relative z-10 mx-auto w-full max-w-7xl items-center px-6 text-center sm:px-10 lg:gap-x-10 lg:text-left ${GRID}`}
      >
        <motion.p variants={rise} aria-hidden className="micro text-gold [grid-area:label]">
          The pleasure of your company is requested
        </motion.p>

        <motion.p
          variants={rise}
          aria-hidden
          className="mt-5 font-serif text-[clamp(3.3rem,14vw,7.25rem)] leading-[0.95] font-light italic text-cream [grid-area:name] lg:mt-6"
        >
          {celebrant.name}’s
        </motion.p>

        <motion.div variants={rise} style={{ y: archY }} className="mt-8 flex justify-center [grid-area:portrait] lg:mt-0 lg:justify-end">
          <Portrait />
        </motion.div>

        <motion.p
          variants={rise}
          aria-hidden
          className="relative z-10 -mt-[0.42em] font-serif text-[clamp(4.4rem,21vw,10.5rem)] leading-[0.85] font-medium tracking-[0.03em] uppercase [grid-area:word] lg:mt-1"
        >
          <span className="text-foil drop-shadow-[0_8px_30px_rgba(0,0,0,0.65)]">{event.word}</span>
        </motion.p>

        <div className="[grid-area:rest]">
          <motion.p variants={rise} aria-hidden className="mt-6 font-serif text-[1.4rem] leading-snug text-cream/85 italic sm:text-2xl">
            celebrating the <span className="font-medium text-gold-light not-italic">{celebrant.milestone}</span> Birthday
          </motion.p>

          <motion.div
            variants={rise}
            aria-hidden
            className="micro mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-[0.62rem] text-cream/70 lg:justify-start"
          >
            <span>{when.weekday}</span>
            <Sparkle className="text-gold" size={7} />
            <span>
              {when.month} {when.day}, {when.year}
            </span>
            <Sparkle className="text-gold" size={7} />
            <span>{when.time}</span>
          </motion.div>

          <motion.div variants={rise} className="mt-9 flex justify-center lg:justify-start">
            <Countdown />
          </motion.div>

          <motion.div variants={rise} className="mt-9 flex flex-col items-center justify-center gap-3 xs:flex-row lg:justify-start">
            <a href="#rsvp" className={buttonClass("gold", "w-full xs:w-auto")}>
              Kindly Reply
            </a>
            <a href="#details" className={buttonClass("ghost", "w-full xs:w-auto")}>
              The Details
            </a>
          </motion.div>
        </div>
      </motion.div>

      <motion.a
        href="#details"
        aria-label="Scroll to the details"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex"
        initial={{ opacity: 0 }}
        animate={{ opacity: revealed ? 1 : 0 }}
        transition={{ delay: 2, duration: 1 }}
      >
        <span className="micro text-[0.55rem] text-cream/45">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-gold/20">
          <motion.span
            className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-transparent via-gold-light to-transparent"
            animate={{ y: ["-100%", "300%"] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.a>
    </section>
  );
}
