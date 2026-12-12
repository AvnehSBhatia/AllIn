/** Film grain over everything. Pointer-transparent and composited, so it costs next to nothing. */
export function Grain() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[300] overflow-hidden opacity-[0.075] mix-blend-overlay">
      <div className="noise absolute -inset-[50%] animate-grain" />
    </div>
  );
}
