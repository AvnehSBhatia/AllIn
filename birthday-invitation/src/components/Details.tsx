import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Car, ChevronDown, Map as MapIcon, MapPin, Navigation, Shirt, Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { invitation } from "../config";
import { appleMapsUrl, downloadICS, googleCalendarUrl, googleMapsUrl, mapEmbedUrl, outlookCalendarUrl } from "../lib/calendar";
import { hasValidDate, isIOS, when } from "../lib/format";
import { buttonClass } from "./ui/button";
import { Reveal, luxe } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

/** "Add to Calendar" with a small menu: Apple / Outlook (.ics), Google, Outlook.com. */
export function AddToCalendar({ variant = "gold" as "gold" | "ghost", align = "left" as "left" | "center" }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  if (!hasValidDate) return null;

  const item = "flex w-full items-center justify-between gap-6 px-5 py-3.5 text-left text-sm text-cream/85 transition-colors hover:bg-gold/10 hover:text-cream";

  return (
    <div ref={ref} className="relative inline-block">
      <button type="button" className={buttonClass(variant)} aria-expanded={open} aria-haspopup="menu" onClick={() => setOpen((o) => !o)}>
        <CalendarPlus size={15} strokeWidth={1.5} />
        Add to Calendar
        <ChevronDown size={14} strokeWidth={1.5} className={`transition-transform duration-500 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.35, ease: luxe }}
            className={`gold-border absolute top-full z-30 mt-3 w-64 overflow-hidden rounded-md bg-[#141217]/95 py-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl ${
              align === "center" ? "left-1/2 -translate-x-1/2" : "left-0"
            }`}
          >
            <button
              role="menuitem"
              type="button"
              className={item}
              onClick={() => {
                downloadICS();
                setOpen(false);
              }}
            >
              {isIOS() ? "Apple Calendar" : "Apple / Outlook"} <span className="micro text-[0.5rem] text-gold/70">.ics</span>
            </button>
            <a role="menuitem" className={item} href={googleCalendarUrl()} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
              Google Calendar <span className="micro text-[0.5rem] text-gold/70">web</span>
            </a>
            <a role="menuitem" className={item} href={outlookCalendarUrl()} target="_blank" rel="noreferrer" onClick={() => setOpen(false)}>
              Outlook.com <span className="micro text-[0.5rem] text-gold/70">web</span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A dark, gilded street-map illustration with a pulsing pin; swaps for the real map on request. */
function VenueMap() {
  const [live, setLive] = useState(false);
  return (
    <div className="gold-border relative h-56 overflow-hidden rounded-md bg-[#0e0e12] sm:h-64">
      {live ? (
        <iframe
          title={`Map of ${invitation.venue.name}`}
          src={mapEmbedUrl()}
          className="absolute inset-0 h-full w-full border-0 [filter:grayscale(1)_invert(0.92)_contrast(0.85)_sepia(0.35)_hue-rotate(-12deg)_brightness(0.9)]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      ) : (
        <>
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden>
            <rect width="400" height="240" fill="#0e0e12" />
            <path d="M-20 175 C 80 150, 140 210, 230 185 S 360 140, 430 160" stroke="#17202e" strokeWidth="22" fill="none" />
            <rect x="248" y="34" width="92" height="58" rx="3" fill="#121a14" />
            {[
              "M0 60 L400 40", "M0 120 L400 128", "M0 210 L400 230", "M60 0 L90 240", "M150 0 L140 240",
              "M232 0 L262 240", "M330 0 L300 240", "M0 20 L180 240", "M400 10 L210 240",
            ].map((d, i) => (
              <path key={d} d={d} stroke={i === 1 || i === 5 ? "#d4af37" : "#2a2731"} strokeOpacity={i === 1 || i === 5 ? 0.35 : 1} strokeWidth={i === 1 || i === 5 ? 3 : 1.4} />
            ))}
            {Array.from({ length: 22 }, (_, i) => (
              <path key={i} d={`M${(i * 53) % 400} ${(i * 31) % 240} l${18 + (i % 3) * 6} ${4 - (i % 5)}`} stroke="#23212a" strokeWidth="1" />
            ))}
          </svg>
          <div className="absolute inset-0 bg-[radial-gradient(50%_60%_at_50%_50%,transparent,rgba(11,11,13,0.75))]" />
          <div className="absolute top-1/2 left-1/2 -translate-1/2">
            <span className="absolute -inset-6 animate-ping-slow rounded-full border border-gold/50" />
            <span className="absolute -inset-3 rounded-full bg-gold/15 blur-md" />
            <MapPin className="relative text-gold-light drop-shadow-[0_4px_12px_rgba(212,175,55,0.8)]" size={34} strokeWidth={1.3} fill="rgba(212,175,55,0.25)" />
          </div>
          <button
            type="button"
            onClick={() => setLive(true)}
            className="glass micro absolute right-3 bottom-3 inline-flex items-center gap-2 rounded-full border border-gold/30 px-4 py-2.5 text-[0.55rem] text-cream/85 transition-colors hover:border-gold hover:text-cream"
          >
            <MapIcon size={13} strokeWidth={1.5} /> Explore the map
          </button>
        </>
      )}
    </div>
  );
}

export function Details() {
  const { venue, event, dressCode } = invitation;
  const facts = [
    { icon: Timer, label: "Arrive", value: `${when.time} sharp` },
    { icon: Shirt, label: "Attire", value: dressCode.title, href: "#attire" },
    { icon: CalendarPlus, label: "Reply by", value: event.rsvpBy, href: "#rsvp" },
  ];

  return (
    <section id="details" className="relative px-6 py-24 sm:px-10 sm:py-36">
      <SectionHeading
        numeral="I"
        kicker="The Particulars"
        title={
          <>
            When <span className="italic text-gold-light">&amp;</span> Where
          </>
        }
        intro={event.tagline}
      />

      <div className="mx-auto mt-16 grid max-w-6xl gap-6 lg:mt-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-8">
        {/* the date */}
        <Reveal className="gold-border glass relative overflow-hidden rounded-md p-8 sm:p-12">
          <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-gold/10 blur-3xl" />
          <p className="micro text-gold">When</p>
          <p className="mt-6 font-serif text-3xl font-light italic text-cream/85 sm:text-4xl">{when.weekday}</p>
          <div className="mt-2 flex items-end gap-5">
            <span className="numerals text-foil font-serif text-[clamp(7rem,28vw,10rem)] leading-[0.8] font-light">{when.day}</span>
            <div className="pb-2">
              <p className="font-serif text-3xl text-cream sm:text-4xl">{when.month}</p>
              <p className="micro mt-2 text-cream/55">{when.year}</p>
            </div>
          </div>
          <div className="my-8 h-px bg-gradient-to-r from-gold/50 via-gold/15 to-transparent" />
          <p className="font-serif text-2xl text-cream">
            {when.time} <span className="text-cream/45 italic">until {when.endTime}</span>
          </p>
          {when.zone && <p className="micro mt-2 text-[0.55rem] text-cream/45">Local time · {when.zone}</p>}
          <div className="mt-9">
            <AddToCalendar />
          </div>
        </Reveal>

        {/* the venue */}
        <Reveal delay={0.12} className="gold-border glass relative overflow-hidden rounded-md p-8 sm:p-12">
          <p className="micro text-gold">Where</p>
          <p className="mt-6 font-serif text-4xl leading-[1.05] font-light text-cream sm:text-5xl">{venue.name}</p>
          <p className="mt-4 text-[0.95rem] leading-relaxed text-cream/65">
            {venue.address}
            <br />
            {venue.city}
          </p>
          <div className="mt-8">
            <VenueMap />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={googleMapsUrl()} target="_blank" rel="noreferrer" className={buttonClass("ghost")}>
              <Navigation size={14} strokeWidth={1.5} /> Google Maps
            </a>
            <a href={appleMapsUrl()} target="_blank" rel="noreferrer" className={buttonClass("quiet")}>
              <MapPin size={14} strokeWidth={1.5} /> Apple Maps
            </a>
          </div>
          {venue.arrival && (
            <p className="mt-7 flex gap-3 text-sm leading-relaxed text-cream/60">
              <Car size={18} strokeWidth={1.3} className="mt-0.5 shrink-0 text-gold" />
              {venue.arrival}
            </p>
          )}
        </Reveal>
      </div>

      {/* at a glance */}
      <div className="mx-auto mt-6 grid max-w-6xl gap-px overflow-hidden rounded-md border border-gold/15 bg-gold/15 sm:grid-cols-3 lg:mt-8">
        {facts.map((f, i) => {
          const body = (
            <>
              <f.icon size={18} strokeWidth={1.3} className="text-gold" />
              <span>
                <span className="micro block text-[0.55rem] text-cream/45">{f.label}</span>
                <span className="mt-1.5 block font-serif text-xl text-cream">{f.value}</span>
              </span>
            </>
          );
          const cls = "flex items-center gap-5 bg-obsidian/90 px-7 py-6 transition-colors duration-500";
          return (
            <Reveal key={f.label} delay={i * 0.08} className="h-full">
              {f.href ? (
                <a href={f.href} className={`${cls} h-full hover:bg-[#17151b]`}>
                  {body}
                </a>
              ) : (
                <div className={`${cls} h-full`}>{body}</div>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
