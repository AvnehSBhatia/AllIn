import { AnimatePresence, motion } from "framer-motion";
import { useCountdown } from "../hooks/useCountdown";
import { hasValidDate, startDate } from "../lib/format";
import { luxe } from "./ui/Reveal";

function Digit({ value }: { value: string }) {
  return (
    <span className="relative inline-block h-[1.08em] overflow-hidden align-top">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={value}
          className="block"
          initial={{ y: "-105%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "105%", opacity: 0 }}
          transition={{ duration: 0.6, ease: luxe }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Rolling({ value }: { value: number }) {
  const text = String(value).padStart(2, "0");
  return (
    <span className="inline-flex">
      {text.split("").map((d, i) => (
        <Digit key={text.length - i} value={d} />
      ))}
    </span>
  );
}

/** Days, hours, minutes and seconds until the party, in thin gold frames. */
export function Countdown() {
  const left = useCountdown(startDate);
  if (!hasValidDate) return null;

  if (left.done) {
    return <p className="font-serif text-3xl italic text-gold-light">Tonight is the night.</p>;
  }

  const units: [string, number][] = [
    ["Days", left.days],
    ["Hours", left.hours],
    ["Minutes", left.minutes],
    ["Seconds", left.seconds],
  ];

  return (
    <div role="timer" aria-label="Countdown to the celebration" className="grid w-full max-w-[25rem] grid-cols-4 gap-2 sm:gap-3">
      {units.map(([label, value]) => (
        <div key={label} className="gold-border glass rounded-[3px] px-1 pt-4 pb-3 text-center">
          <div className="numerals font-serif text-[2.15rem] leading-none font-light text-cream sm:text-5xl" aria-hidden={label === "Seconds"}>
            <Rolling value={value} />
          </div>
          <div className="micro mt-2.5 text-[0.5rem] tracking-[0.28em] text-gold/85 sm:text-[0.56rem]">{label}</div>
        </div>
      ))}
    </div>
  );
}
