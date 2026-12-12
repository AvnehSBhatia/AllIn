import { invitation } from "../config";
import { romanYear } from "../lib/format";
import { Ornament } from "./ui/Ornament";
import { Reveal } from "./ui/Reveal";
import { WaxSeal } from "./WaxSeal";

export function Footer() {
  const { hosts, event } = invitation;
  return (
    <footer className="relative overflow-hidden border-t border-gold/10 px-6 pt-24 pb-[max(3rem,env(safe-area-inset-bottom))] text-center sm:pt-32">
      <Reveal>
        <WaxSeal className="mx-auto size-20 sm:size-24" />
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-10 font-serif text-5xl font-light italic sm:text-7xl">Until then.</p>
      </Reveal>
      <Reveal delay={0.18}>
        <p className="mx-auto mt-5 max-w-md text-[0.95rem] leading-relaxed text-cream/60">
          The champagne is on ice and your seat is waiting. Kindly reply by <span className="text-gold-light">{event.rsvpBy}</span>.
        </p>
      </Reveal>
      <Reveal delay={0.24}>
        <Ornament className="mx-auto mt-10" />
        <p className="micro mt-8 text-[0.6rem] text-cream/50">Hosted with love by</p>
        <p className="mt-3 font-serif text-2xl text-cream/90 sm:text-3xl">{hosts.names}</p>
        {(hosts.phone || hosts.email) && (
          <p className="mt-6 text-sm text-cream/55">
            Questions?{" "}
            {hosts.phone && (
              <a className="text-gold-light underline decoration-gold/40 underline-offset-4 hover:decoration-gold" href={`tel:${hosts.phone.replace(/[^\d+]/g, "")}`}>
                {hosts.phone}
              </a>
            )}
            {hosts.phone && hosts.email && <span className="mx-2 text-gold/50">·</span>}
            {hosts.email && (
              <a className="text-gold-light underline decoration-gold/40 underline-offset-4 hover:decoration-gold" href={`mailto:${hosts.email}`}>
                {hosts.email}
              </a>
            )}
          </p>
        )}
        <p className="micro mt-16 text-[0.55rem] text-cream/30">{romanYear}</p>
      </Reveal>
    </footer>
  );
}
