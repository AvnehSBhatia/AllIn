import { AnimatePresence, motion } from "framer-motion";
import { Check, Feather, LoaderCircle, Music2, Send, Wine, type LucideIcon } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type InputHTMLAttributes, type Ref, type TextareaHTMLAttributes } from "react";
import { invitation } from "../config";
import { burst, shower } from "../lib/confetti";
import { confirmationCode, deliverRsvp, emptyDraft, loadRsvp, saveRsvp, type Attendance, type Rsvp, type RsvpDraft } from "../lib/rsvp";
import { Ticket } from "./Ticket";
import { buttonClass } from "./ui/button";
import { luxe } from "./ui/Reveal";
import { SectionHeading } from "./ui/SectionHeading";

type FieldProps = {
  label: string;
  value: string;
  onValue: (v: string) => void;
  error?: string;
  hint?: string;
  icon?: LucideIcon;
  counter?: number;
} & (
  | ({ multiline?: false; ref?: Ref<HTMLInputElement> } & Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">)
  | ({ multiline: true } & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "onChange">)
);

/** An underlined field whose label floats up when you type, with a gold line that draws across on focus. */
function Field({ label, value, onValue, error, hint, icon: Icon, counter, multiline, ...rest }: FieldProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const floated = focused || value.length > 0;
  const describedBy = error || hint ? `${id}-msg` : undefined;
  const shared = {
    id,
    value,
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": describedBy,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    className: `w-full resize-none bg-transparent pt-8 pb-3 font-serif text-[1.35rem] leading-snug text-cream outline-none placeholder:text-transparent ${Icon ? "pr-9" : ""}`,
  };
  return (
    <div>
      <div className="relative">
        <label
          htmlFor={id}
          className={`micro pointer-events-none absolute left-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            floated ? "top-0 text-[0.55rem] text-gold" : "top-[2.05rem] text-[0.68rem] text-cream/50"
          }`}
        >
          {label}
        </label>
        {multiline ? (
          <textarea rows={4} {...shared} {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)} onChange={(e) => onValue(e.target.value)} />
        ) : (
          <input {...shared} {...(rest as InputHTMLAttributes<HTMLInputElement>)} onChange={(e) => onValue(e.target.value)} />
        )}
        {Icon && <Icon aria-hidden size={17} strokeWidth={1.3} className={`absolute right-0 bottom-4 transition-colors ${focused ? "text-gold" : "text-cream/30"}`} />}
        <span aria-hidden className={`absolute bottom-0 left-0 h-px w-full ${error ? "bg-rose-light/60" : "bg-cream/15"}`} />
        <span
          aria-hidden
          className={`absolute bottom-0 left-0 h-px w-full origin-left bg-gradient-to-r from-gold-light via-gold to-rose transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            focused ? "scale-x-100" : "scale-x-0"
          }`}
        />
      </div>
      <div className="mt-2 flex justify-between gap-4 text-xs">
        <span id={describedBy} className={error ? "text-rose-light" : "text-cream/40"} role={error ? "alert" : undefined}>
          {error || hint}
        </span>
        {counter !== undefined && (
          <span className="numerals shrink-0 text-cream/35">
            {value.length}/{counter}
          </span>
        )}
      </div>
    </div>
  );
}

const CHOICES: { value: Attendance; title: string; line: string; icon: LucideIcon }[] = [
  { value: "accepts", title: "Joyfully Accepts", line: "Save me a glass of champagne.", icon: Wine },
  { value: "declines", title: "Regretfully Declines", line: "I’ll be toasting from afar.", icon: Feather },
];

export function RSVP({ guest }: { guest: string }) {
  const { rsvp: settings, event, celebrant } = invitation;
  const [saved, setSaved] = useState<Rsvp | null>(() => loadRsvp());
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<RsvpDraft>(() => emptyDraft(guest));
  const [errors, setErrors] = useState<{ name?: string; attendance?: string }>({});
  const [sending, setSending] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const attendanceRef = useRef<HTMLFieldSetElement>(null);

  const set = <K extends keyof RsvpDraft>(key: K, value: RsvpDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    if (key === "name" || key === "attendance") setErrors((e) => ({ ...e, [key]: undefined }));
  };
  const accepts = draft.attendance === "accepts";
  const toggleDiet = (option: string) =>
    set("dietary", draft.dietary.includes(option) ? draft.dietary.filter((d) => d !== option) : [...draft.dietary, option]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found: typeof errors = {};
    if (!draft.name.trim()) found.name = "Kindly tell us your name.";
    if (!draft.attendance) found.attendance = "Kindly let us know whether you can join.";
    setErrors(found);
    if (found.name) return nameRef.current?.focus();
    if (found.attendance) return attendanceRef.current?.querySelector("input")?.focus();

    setSending(true);
    const rsvp: Rsvp = {
      name: draft.name.trim(),
      attendance: draft.attendance as Attendance,
      plusOne: accepts && settings.allowPlusOne ? draft.plusOne.trim() : "",
      dietary: accepts ? draft.dietary : [],
      dietaryNote: accepts ? draft.dietaryNote.trim() : "",
      song: accepts ? draft.song.trim() : "",
      note: draft.note.trim(),
      code: saved?.code ?? confirmationCode(),
      submittedAt: new Date().toISOString(),
      delivered: false,
    };
    const [delivered] = await Promise.all([deliverRsvp(rsvp), new Promise((r) => setTimeout(r, 900))]);
    rsvp.delivered = delivered;
    saveRsvp(rsvp);
    setSaved(rsvp);
    setEditing(false);
    setSending(false);

    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (rsvp.attendance === "accepts") {
      setTimeout(() => {
        burst({ x: w * 0.5, y: h * 0.92, count: 160, spread: 50, power: 1.25 });
        burst({ x: w * 0.12, y: h, count: 60, spread: 25, power: 1.1 });
        burst({ x: w * 0.88, y: h, count: 60, spread: 25, power: 1.1 });
      }, 350);
      setTimeout(() => shower(110), 700);
    } else {
      setTimeout(() => burst({ x: w * 0.5, y: h * 0.8, count: 45, spread: 40, power: 0.7 }), 350);
    }
  }

  const showTicket = saved && !editing;

  return (
    <section id="rsvp" ref={sectionRef} className="relative px-5 py-24 sm:px-10 sm:py-36">
      <SectionHeading
        numeral="IV"
        kicker="Répondez s’il vous plaît"
        title={
          <>
            Kindly <span className="italic text-gold-light">Reply</span>
          </>
        }
        intro={
          <>
            {celebrant.name} would be honoured by your reply by <span className="text-gold-light">{event.rsvpBy}</span>.
          </>
        }
      />

      <div className="mx-auto mt-14 max-w-2xl">
        <AnimatePresence mode="wait">
          {showTicket ? (
            <motion.div key="ticket" exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }}>
              <Ticket
                rsvp={saved}
                onEdit={() => {
                  setDraft({ ...saved });
                  setEditing(true);
                }}
              />
            </motion.div>
          ) : (
            <motion.form
              key="form"
              noValidate
              onSubmit={submit}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              exit={{ opacity: 0, scale: 0.97, filter: "blur(6px)" }}
              transition={{ duration: 0.9, ease: luxe }}
              className="gold-border glass relative space-y-10 rounded-lg px-6 py-10 sm:px-12 sm:py-14"
            >
              <Field
                label="Full name"
                value={draft.name}
                onValue={(v) => set("name", v)}
                error={errors.name}
                autoComplete="name"
                enterKeyHint="next"
                ref={nameRef}
                maxLength={80}
              />

              <fieldset ref={attendanceRef} aria-describedby={errors.attendance ? "attendance-error" : undefined}>
                <legend className="micro text-[0.55rem] text-gold">Will you join us?</legend>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {CHOICES.map(({ value, title, line, icon: Icon }) => {
                    const on = draft.attendance === value;
                    return (
                      <label
                        key={value}
                        className={`shimmer relative flex cursor-pointer items-center gap-4 rounded-md border px-5 py-5 transition-[border-color,background-color,box-shadow] duration-500 has-[:focus-visible]:ring-1 has-[:focus-visible]:ring-gold ${
                          on
                            ? "border-gold bg-gold/[0.12] shadow-[0_0_40px_-12px_rgba(212,175,55,0.6)]"
                            : "border-cream/15 hover:border-gold/50 hover:bg-white/[0.02]"
                        }`}
                      >
                        <input type="radio" name="attendance" value={value} checked={on} onChange={() => set("attendance", value)} className="sr-only" />
                        <span className={`grid size-11 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${on ? "border-gold bg-gold text-obsidian" : "border-cream/20 text-gold"}`}>
                          <Icon size={18} strokeWidth={1.4} />
                        </span>
                        <span>
                          <span className="block font-serif text-[1.45rem] leading-tight text-cream italic">{title}</span>
                          <span className="mt-1 block text-xs text-cream/50">{line}</span>
                        </span>
                        <AnimatePresence>
                          {on && (
                            <motion.span
                              initial={{ scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              exit={{ scale: 0, opacity: 0 }}
                              className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-gold text-obsidian"
                            >
                              <Check size={12} strokeWidth={2.4} />
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </label>
                    );
                  })}
                </div>
                {errors.attendance && (
                  <p id="attendance-error" role="alert" className="mt-3 text-xs text-rose-light">
                    {errors.attendance}
                  </p>
                )}
              </fieldset>

              <AnimatePresence initial={false}>
                {accepts && (
                  <motion.div
                    key="accepts"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.7, ease: luxe }}
                    className="-mx-2 overflow-hidden px-2"
                  >
                    <div className="space-y-10 pt-1">
                      {settings.allowPlusOne && (
                        <Field
                          label="Plus-one’s full name"
                          hint="Leave blank if you’re coming solo."
                          value={draft.plusOne}
                          onValue={(v) => set("plusOne", v)}
                          maxLength={80}
                        />
                      )}

                      <div>
                        <p className="micro text-[0.55rem] text-gold">Dietary requirements</p>
                        <div className="mt-5 flex flex-wrap gap-2.5">
                          {settings.dietaryOptions.map((option) => {
                            const on = draft.dietary.includes(option);
                            return (
                              <button
                                key={option}
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggleDiet(option)}
                                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-[0.68rem] font-medium tracking-[0.14em] uppercase transition-all duration-500 ${
                                  on ? "border-gold bg-gold/15 text-gold-light" : "border-cream/15 text-cream/60 hover:border-gold/50 hover:text-cream"
                                }`}
                              >
                                {on && <Check size={11} strokeWidth={2.2} />}
                                {option}
                              </button>
                            );
                          })}
                        </div>
                        <div className="mt-7">
                          <Field
                            label="Allergies or anything else"
                            value={draft.dietaryNote}
                            onValue={(v) => set("dietaryNote", v)}
                            maxLength={160}
                          />
                        </div>
                      </div>

                      <Field
                        label="A song request for the DJ"
                        hint="The one that gets you on the dance floor."
                        icon={Music2}
                        value={draft.song}
                        onValue={(v) => set("song", v)}
                        maxLength={120}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <Field
                multiline
                label={`Leave a birthday note for ${celebrant.name}`}
                value={draft.note}
                onValue={(v) => set("note", v.slice(0, settings.noteMaxLength))}
                counter={settings.noteMaxLength}
                maxLength={settings.noteMaxLength}
              />

              <div className="pt-2">
                <button type="submit" disabled={sending} className={buttonClass("gold", "w-full !py-5")}>
                  {sending ? (
                    <>
                      <LoaderCircle size={16} strokeWidth={1.6} className="animate-spin" /> Sealing your reply…
                    </>
                  ) : (
                    <>
                      <Send size={15} strokeWidth={1.5} /> Send my reply
                    </>
                  )}
                </button>
                {editing && (
                  <button type="button" onClick={() => setEditing(false)} className="micro mx-auto mt-5 block text-[0.55rem] text-cream/45 underline-offset-4 hover:text-cream hover:underline">
                    Keep my earlier reply
                  </button>
                )}
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
