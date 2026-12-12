type Variant = "gold" | "ghost" | "quiet";

const base =
  "shimmer inline-flex items-center justify-center gap-2.5 rounded-full font-sans text-[0.68rem] font-semibold uppercase tracking-[0.28em] transition-[transform,box-shadow,background-color,color,border-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  gold: "bg-foil px-8 py-4 text-obsidian shadow-[0_12px_40px_-12px_rgba(212,175,55,0.7)] hover:shadow-[0_18px_50px_-10px_rgba(212,175,55,0.9)] hover:-translate-y-0.5",
  ghost: "border border-gold/45 px-7 py-[0.95rem] text-cream hover:border-gold hover:bg-gold/10 hover:-translate-y-0.5",
  quiet: "border border-cream/15 px-5 py-3 text-cream/80 hover:border-gold/60 hover:text-cream",
};

/** Class names for the gold button family, usable on <a> and <button>. */
export const buttonClass = (variant: Variant = "gold", extra = "") => `${base} ${variants[variant]} ${extra}`;
