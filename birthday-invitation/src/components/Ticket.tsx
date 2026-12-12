import { motion, useMotionValue, useSpring } from "framer-motion";
import { Mail, MessageSquareText, Pencil } from "lucide-react";
import { useMemo, type PointerEvent } from "react";
import { invitation } from "../config";
import { eventTitle, romanYear, when } from "../lib/format";
import { mailHref, smsHref, type Rsvp } from "../lib/rsvp";
import { AddToCalendar } from "./Details";
import { buttonClass } from "./ui/button";
import { luxe } from "./ui/Reveal";

function Barcode({ code }: { code: string }) {
  const bars = useMemo(() => {
    let seed = [...code].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
    const rand = () => {
      seed = Math.imul(seed ^ (seed >>> 13), 1274126177);
      return ((seed ^ (seed >>> 16)) >>> 0) / 4294967296;
    };
    const out: { x: number; w: number }[] = [];
    let x = 0;
    while (x < 104) {
      const w = [1, 1, 1.6, 2.2, 3][Math.floor(rand() * 5)];
      out.push({ x, w });
      x += w + [1.1, 1.6, 2.4][Math.floor(rand() * 3)];
    }
    return out;
  }, [code]);
  return (
    <svg viewBox="0 0 106 56" className="h-12 w-[96px] shrink-0 sm:h-14 sm:w-[106px]" aria-hidden>
      {bars.map((b, i) => (
        <rect key={i} x={b.x} width={b.w} height="56" fill="#1b1713" />
      ))}
    </svg>
  );
}

function Item({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <p className="micro text-[0.5rem] text-gold-deep">{label}</p>
      <p className="mt-1.5 font-serif text-[1.2rem] leading-tight text-ink">{value}</p>
    </div>
  );
}

/** The confirmation pass: a cream ticket with a velvet header, a perforated stub and a barcode. */
export function Ticket({ rsvp, onEdit }: { rsvp: Rsvp; onEdit: () => void }) {
  const { hosts, venue, dressCode, celebrant } = invitation;
  const accepts = rsvp.attendance === "accepts";
  const admit = accepts ? (rsvp.plusOne ? "Admit Two" : "Admit One") : "With Regrets";

  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 120, damping: 14 });
  const rotateY = useSpring(ry, { stiffness: 120, damping: 14 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 10);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 8);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  const canText = Boolean(hosts.phone);
  const canEmail = Boolean(hosts.email);
  const status = rsvp.delivered
    ? `Your reply has been delivered to ${hosts.names}.`
    : invitation.rsvp.endpoint
      ? "We couldn't reach the host just now. Please send your reply by text or email."
      : `Your reply is saved on this device. Send it to ${hosts.names} so they have it too.`;

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.92, rotateX: 22 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={{ duration: 1.3, ease: luxe }}
        style={{ transformPerspective: 1200 }}
      >
        <motion.div
          onPointerMove={onMove}
          onPointerLeave={reset}
          style={{ rotateX, rotateY, transformPerspective: 1200 }}
          className="mx-auto max-w-[34rem] drop-shadow-[0_45px_50px_rgba(0,0,0,0.75)]"
        >
          <div className="ticket paper relative overflow-hidden rounded-[16px]">
            {/* velvet header */}
            <div className="velvet relative overflow-hidden px-7 pt-7 pb-7 sm:px-9">
              <div aria-hidden className="noise absolute inset-0 opacity-[0.08] mix-blend-overlay" />
              <motion.div
                aria-hidden
                className="absolute inset-y-0 -left-1/3 w-1/3 bg-[linear-gradient(100deg,transparent,rgba(255,240,205,0.2),rgba(232,195,185,0.15),transparent)]"
                animate={{ x: ["0%", "450%"] }}
                transition={{ duration: 3.2, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut" }}
              />
              <div className="relative flex items-start justify-between gap-4">
                <span className="micro text-[0.58rem] text-gold">{admit}</span>
                <span className="micro text-[0.52rem] text-cream/45">No. {rsvp.code}</span>
              </div>
              <p className="text-foil relative mt-6 font-serif text-[2.4rem] leading-[0.95] font-light italic sm:text-5xl">{eventTitle}</p>
              <p className="micro relative mt-3 text-[0.52rem] text-cream/55">
                The {celebrant.milestone} Birthday · {romanYear}
              </p>
            </div>
            <div className="bg-foil h-1.5" />

            {/* the particulars */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-5 px-7 pt-7 pb-8 sm:px-9">
              <Item wide label="Guest" value={rsvp.name} />
              {accepts && rsvp.plusOne && <Item wide label="Plus-one" value={rsvp.plusOne} />}
              {accepts ? (
                <>
                  <Item label="Date" value={`${when.weekdayShort}, ${when.monthShort} ${when.day}`} />
                  <Item label="Doors" value={when.time} />
                  <Item label="Venue" value={venue.name} />
                  <Item label="Attire" value={dressCode.title} />
                </>
              ) : (
                <p className="col-span-2 font-serif text-xl leading-snug text-ink/75 italic">
                  You will be dearly missed. We’ll raise a glass to you at midnight.
                </p>
              )}
              {rsvp.note && (
                <p className="col-span-2 border-l border-gold/60 pl-4 font-serif text-[1.05rem] leading-snug text-ink/70 italic">“{rsvp.note}”</p>
              )}
            </div>

            {/* perforation and stub */}
            <div aria-hidden className="mx-6 border-t-[1.5px] border-dashed border-ink/20" />
            <div className="flex h-[104px] items-center justify-between gap-5 px-7 sm:px-9">
              <div className="min-w-0">
                <p className="micro text-[0.5rem] text-gold-deep">Confirmation</p>
                <p className="numerals mt-1 font-serif text-[1.6rem] leading-none font-medium tracking-[0.08em] text-ink">{rsvp.code}</p>
                <p className="micro mt-2 truncate text-[0.48rem] text-ink/45">{accepts ? "Present at the door" : "Thank you for replying"}</p>
              </div>
              <Barcode code={rsvp.code} />
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="mx-auto mt-12 max-w-[34rem] text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.6, ease: luxe }}
      >
        <p className="font-serif text-2xl text-cream italic">
          {accepts ? "Your seat is reserved." : "Thank you for letting us know."}
        </p>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-cream/55">{status}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {!rsvp.delivered && canText && (
            <a href={smsHref(rsvp)} className={buttonClass("gold")}>
              <MessageSquareText size={15} strokeWidth={1.5} /> Text my reply
            </a>
          )}
          {!rsvp.delivered && canEmail && (
            <a href={mailHref(rsvp)} className={buttonClass(canText ? "ghost" : "gold")}>
              <Mail size={15} strokeWidth={1.5} /> Email my reply
            </a>
          )}
          {accepts && <AddToCalendar variant="ghost" align="center" />}
        </div>
        <button type="button" onClick={onEdit} className={buttonClass("quiet", "mt-6")}>
          <Pencil size={13} strokeWidth={1.5} /> Change my reply
        </button>
      </motion.div>
    </div>
  );
}
