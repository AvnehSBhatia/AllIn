import { useEffect, useState } from "react";

export interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
}

const split = (target: number): Countdown => {
  const ms = Math.max(0, target - Date.now());
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: ms === 0,
  };
};

/** Ticks once a second, on the second. */
export function useCountdown(target: Date): Countdown {
  const time = target.getTime();
  const [left, setLeft] = useState(() => split(time));

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      setLeft(split(time));
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
    };
    tick();
    return () => clearTimeout(timer);
  }, [time]);

  return left;
}
