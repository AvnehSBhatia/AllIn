import { motion, useMotionValue, useSpring, useMotionTemplate } from "framer-motion";
import { useEffect, useState } from "react";
import { GoldDust } from "./GoldDust";

/** The room: velvet darkness, two soft pools of light, drifting gold, and a spotlight that follows the cursor. */
export function Backdrop() {
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const sx = useSpring(x, { stiffness: 60, damping: 20 });
  const sy = useSpring(y, { stiffness: 60, damping: 20 });
  const spotlight = useMotionTemplate`radial-gradient(520px circle at ${sx}px ${sy}px, rgba(212,175,55,0.075), transparent 65%)`;
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    const fine = matchMedia("(pointer: fine)").matches;
    setFinePointer(fine);
    if (!fine) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_-10%,rgba(212,175,55,0.13),transparent_60%),radial-gradient(60%_50%_at_0%_100%,rgba(183,110,121,0.10),transparent_65%),radial-gradient(50%_40%_at_100%_60%,rgba(28,35,64,0.45),transparent_70%)]" />
      <GoldDust />
      {finePointer && <motion.div className="absolute inset-0" style={{ background: spotlight }} />}
      <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_40%,transparent_55%,rgba(0,0,0,0.65))]" />
    </div>
  );
}
