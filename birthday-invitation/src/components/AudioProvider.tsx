import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { invitation } from "../config";
import { FileAmbience, LoungeAmbience, type Ambience } from "../lib/lounge";

interface AudioState {
  playing: boolean;
  supported: boolean;
  play: () => void;
  pause: () => void;
  toggle: () => void;
}

const AudioContextState = createContext<AudioState | null>(null);

export function AudioProvider({ children }: { children: ReactNode }) {
  const player = useRef<Ambience | null>(null);
  const [playing, setPlaying] = useState(false);
  const resumeOnReturn = useRef(false);
  const supported = typeof window !== "undefined" && ("AudioContext" in window || "webkitAudioContext" in window);

  const get = () => {
    if (!player.current) {
      player.current = invitation.audio.src ? new FileAmbience(invitation.audio.src) : new LoungeAmbience();
    }
    return player.current;
  };

  const play = useCallback(() => {
    if (!supported) return;
    setPlaying(true);
    get()
      .play()
      .catch(() => setPlaying(false));
  }, [supported]);

  const pause = useCallback(() => {
    setPlaying(false);
    player.current?.pause();
  }, []);

  const toggle = useCallback(() => (playing ? pause() : play()), [playing, pause, play]);

  // be polite: stop when the guest leaves the tab, carry on when they come back
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && playing) {
        resumeOnReturn.current = true;
        player.current?.pause();
      } else if (!document.hidden && resumeOnReturn.current) {
        resumeOnReturn.current = false;
        player.current?.play().catch(() => setPlaying(false));
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing]);

  const value = useMemo(() => ({ playing, supported, play, pause, toggle }), [playing, supported, play, pause, toggle]);
  return <AudioContextState.Provider value={value}>{children}</AudioContextState.Provider>;
}

export function useAmbience() {
  const ctx = useContext(AudioContextState);
  if (!ctx) throw new Error("useAmbience must be used inside <AudioProvider>");
  return ctx;
}
