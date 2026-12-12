import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { invitation } from "../config";
import { ornament } from "../lib/format";
import { buttonClass } from "./ui/button";
import { luxe } from "./ui/Reveal";

const LINKS = [
  { href: "#details", label: "Details" },
  { href: "#evening", label: "The Evening" },
  { href: "#attire", label: "Attire" },
];

export function Nav({ revealed }: { revealed: boolean }) {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 40));
  const { celebrant } = invitation;

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={revealed ? { y: 0, opacity: 1 } : {}}
      transition={{ duration: 1.2, delay: 0.6, ease: luxe }}
      className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)] transition-[background-color,border-color,backdrop-filter] duration-700 ${
        scrolled ? "border-b border-gold/15 bg-obsidian/70 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-10" aria-label="Sections">
        <a href="#top" className="group flex items-center gap-3" aria-label="Back to the top">
          <span className="bg-foil grid size-9 place-items-center rounded-full font-serif text-lg font-semibold italic text-obsidian shadow-[0_4px_18px_-4px_rgba(212,175,55,0.7)] transition-transform duration-700 group-hover:rotate-[360deg]">
            {ornament(celebrant.monogram).slice(0, 2) || "✦"}
          </span>
          <span className="micro hidden text-[0.6rem] text-cream/80 xs:inline">
            {celebrant.name} <span className="text-gold">·</span> {celebrant.milestone}
          </span>
        </a>
        <div className="flex items-center gap-8">
          <ul className="hidden items-center gap-8 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="micro relative text-[0.6rem] text-cream/70 transition-colors hover:text-gold-light after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:after:scale-x-100">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#rsvp" className={buttonClass("ghost", "!px-5 !py-2.5 !text-[0.6rem]")}>
            RSVP
          </a>
        </div>
      </nav>
    </motion.header>
  );
}
