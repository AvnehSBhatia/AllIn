import { motion } from "framer-motion";
import { Check, RotateCcw, X } from "lucide-react";
import { useState } from "react";
import { invitation } from "../config";
import type { Look, Swatch as SwatchType } from "../types";
import { LookIllustration } from "./LookIllustration";
import { Sparkle } from "./ui/Ornament";
import { Reveal, luxe } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

/** Mixes a hex colour toward another by amount (0–1). */
function mix(hex: string, toward: string, amount: number) {
  const parse = (h: string) => {
    const v = h.replace("#", "");
    const full = v.length === 3 ? v.split("").map((c) => c + c).join("") : v;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  };
  const a = parse(hex);
  const b = parse(toward);
  return `rgb(${a.map((c, i) => Math.round(c + (b[i] - c) * amount)).join(",")})`;
}

function Swatch({ swatch, index }: { swatch: SwatchType; index: number }) {
  const { hex } = swatch;
  const metal = `radial-gradient(circle at 32% 26%, ${mix(hex, "#ffffff", 0.75)} 0%, ${mix(hex, "#ffffff", 0.35)} 16%, ${hex} 48%, ${mix(hex, "#000000", 0.55)} 100%)`;
  return (
    <motion.li
      className="group flex w-20 flex-col items-center text-center sm:w-24"
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.9, delay: index * 0.07, ease: luxe }}
    >
      <motion.span
        whileHover={{ y: -8, scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="relative block size-16 rounded-full shadow-[0_18px_30px_-12px_rgba(0,0,0,0.9),0_0_0_1px_rgba(212,175,55,0.35)] sm:size-20"
        style={{ background: metal }}
      >
        {/* metallic banding that turns slowly on hover */}
        <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,transparent,rgba(255,255,255,0.4)_12%,transparent_28%,rgba(0,0,0,0.3)_50%,transparent_62%,rgba(255,255,255,0.3)_78%,transparent)] opacity-70 mix-blend-overlay transition-opacity duration-700 group-hover:animate-spin-slow group-hover:opacity-100" />
        <span className="absolute top-[14%] left-[22%] h-[18%] w-[30%] rotate-[-25deg] rounded-full bg-white/45 blur-[3px]" />
      </motion.span>
      <span className="mt-4 font-serif text-lg leading-tight text-cream">{swatch.name}</span>
      <span className="micro mt-1 text-[0.5rem] text-cream/40">{hex}</span>
    </motion.li>
  );
}

function LookCard({ look, index }: { look: Look; index: number }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <motion.div
      className="w-[76vw] max-w-[19rem] shrink-0 snap-center sm:w-auto sm:max-w-none"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 1.1, delay: index * 0.1, ease: luxe }}
    >
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
        aria-label={`${look.title}. ${flipped ? "Show the illustration" : "Show the details"}`}
        className="group relative block aspect-[3/4.25] w-full text-left [perspective:1600px]"
      >
        <motion.span
          className="preserve-3d absolute inset-0 block"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.95, ease: luxe }}
        >
          {/* front: the drawing */}
          <span className="backface-hidden absolute inset-0 block overflow-hidden rounded-md bg-[linear-gradient(165deg,#1c1822_0%,#0f0e12_60%,#0b0b0d_100%)] shadow-[0_40px_80px_-40px_rgba(0,0,0,0.95)] transition-shadow duration-700 group-hover:shadow-[0_40px_80px_-30px_rgba(212,175,55,0.35)]">
            <span className="gold-border absolute inset-0 block rounded-md" />
            <span className="absolute inset-3 block rounded-[3px] border border-gold/15" />
            <span className="absolute inset-0 block bg-[radial-gradient(70%_45%_at_50%_40%,rgba(212,175,55,0.14),transparent_70%)]" />
            <span className="shimmer absolute inset-0 block" />
            <span className="micro absolute top-7 left-7 text-[0.52rem] text-gold/70">No. 0{index + 1}</span>
            <span className="micro absolute top-7 right-7 text-[0.52rem] text-cream/35">Lookbook</span>
            <LookIllustration kind={look.illustration} className="absolute top-[15%] left-1/2 h-[50%] -translate-x-1/2 transition-transform duration-1000 group-hover:scale-[1.04]" />
            <span className="absolute inset-x-7 bottom-7 block">
              <span className="block font-serif text-[2rem] leading-none font-light text-cream">{look.title}</span>
              <span className="micro mt-3 block text-[0.52rem] text-gold">{look.kicker}</span>
              <span className="micro mt-5 flex items-center gap-2 text-[0.5rem] text-cream/40 transition-colors group-hover:text-cream/70">
                <RotateCcw size={11} strokeWidth={1.5} /> Tap to reveal
              </span>
            </span>
          </span>

          {/* back: the brief, on cream card stock */}
          <span className="paper backface-hidden absolute inset-0 block overflow-hidden rounded-md [transform:rotateY(180deg)]">
            <span className="absolute inset-3 block rounded-[3px] border border-gold/45" />
            <span className="absolute inset-[15px] block rounded-[2px] border border-gold/20" />
            <span className="relative flex h-full flex-col px-8 py-9">
              <span className="micro text-[0.52rem] text-gold-deep">No. 0{index + 1} · {look.kicker}</span>
              <span className="mt-4 block font-serif text-[2rem] leading-none font-medium text-ink">{look.title}</span>
              <span className="mt-4 block font-serif text-[1.08rem] leading-snug text-ink/75 italic">{look.description}</span>
              <span className="mt-auto block space-y-2.5">
                {look.details.map((d) => (
                  <span key={d} className="flex items-start gap-2.5 text-[0.8rem] leading-snug text-ink/80">
                    <Sparkle className="mt-1 shrink-0 text-gold-deep" size={8} />
                    {d}
                  </span>
                ))}
              </span>
              <span className="micro mt-6 flex items-center gap-2 text-[0.5rem] text-ink/40">
                <RotateCcw size={11} strokeWidth={1.5} /> Tap to return
              </span>
            </span>
          </span>
        </motion.span>
      </button>
    </motion.div>
  );
}

export function DressCode() {
  const { dressCode } = invitation;
  return (
    <section id="attire" className="relative overflow-hidden py-24 sm:py-36">
      <div aria-hidden className="pointer-events-none absolute top-1/3 left-1/2 h-[40rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(183,110,121,0.12),transparent)]" />
      <div className="px-6 sm:px-10">
        <SectionHeading numeral="III" kicker="The Attire" title={dressCode.title} intro={dressCode.summary} />
      </div>

      {/* the palette */}
      <div className="mx-auto mt-16 max-w-4xl px-6 text-center">
        <Reveal>
          <p className="micro text-[0.6rem] text-cream/55">The Palette of the Evening</p>
        </Reveal>
        <ul className="mt-9 flex flex-wrap justify-center gap-x-4 gap-y-8 sm:gap-x-8">
          {dressCode.palette.map((s, i) => (
            <Swatch key={s.hex + s.name} swatch={s} index={i} />
          ))}
        </ul>
      </div>

      {/* the lookbook: a swipeable row on phones, a grid on larger screens */}
      <div className="mx-auto mt-24 max-w-7xl">
        <Reveal className="px-6 text-center sm:px-10">
          <p className="micro text-[0.6rem] text-cream/55">The Lookbook</p>
          <p className="mt-3 font-serif text-2xl text-cream/80 italic sm:text-3xl">Tap a card for the brief.</p>
        </Reveal>
        <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-[12vw] pb-6 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-10 lg:grid-cols-4">
          {dressCode.looks.map((look, i) => (
            <LookCard key={look.title} look={look} index={i} />
          ))}
        </div>
        <p className="micro mt-2 text-center text-[0.5rem] text-cream/35 sm:hidden">Swipe for more looks</p>
      </div>

      {/* embrace / avoid */}
      <div className="mx-auto mt-20 grid max-w-4xl gap-6 px-6 sm:grid-cols-2 sm:px-10">
        {[
          { title: "Embrace", items: dressCode.embrace, Icon: Check, tone: "text-gold-light" },
          { title: "Kindly Avoid", items: dressCode.avoid, Icon: X, tone: "text-rose-light" },
        ].map(({ title, items, Icon, tone }, i) => (
          <Reveal key={title} delay={i * 0.1} className="gold-border glass rounded-md p-8">
            <p className={`micro ${tone}`}>{title}</p>
            <ul className="mt-6 space-y-4">
              {items.map((item) => (
                <li key={item} className="flex items-center gap-4 font-serif text-xl text-cream/90">
                  <span className={`grid size-7 shrink-0 place-items-center rounded-full border border-current/40 ${tone}`}>
                    <Icon size={13} strokeWidth={1.6} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
