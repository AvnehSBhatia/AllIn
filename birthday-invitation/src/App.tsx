import { AnimatePresence, MotionConfig } from "framer-motion";
import { useState } from "react";
import { AudioProvider } from "./components/AudioProvider";
import { AudioToggle } from "./components/AudioToggle";
import { Backdrop } from "./components/backdrop/Backdrop";
import { Details } from "./components/Details";
import { DressCode } from "./components/DressCode";
import { Envelope } from "./components/Envelope";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Itinerary } from "./components/Itinerary";
import { Nav } from "./components/Nav";
import { RSVP } from "./components/RSVP";
import { Grain } from "./components/ui/Grain";
import { Marquee } from "./components/ui/Marquee";
import { invitation } from "./config";
import { guestFromUrl } from "./hooks/useGuest";
import { ornament } from "./lib/format";

const OPENED_KEY = "soiree.opened";

const wasOpened = () => {
  try {
    return sessionStorage.getItem(OPENED_KEY) === "1" || new URLSearchParams(location.search).has("skip");
  } catch {
    return false;
  }
};

export default function App() {
  const [opened, setOpened] = useState(wasOpened);
  const [guest] = useState(guestFromUrl);
  const { celebrant } = invitation;

  const open = () => {
    setOpened(true);
    try {
      sessionStorage.setItem(OPENED_KEY, "1");
    } catch {
      /* private mode */
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <AudioProvider>
        <Backdrop />

        <AnimatePresence>{!opened && <Envelope key="envelope" guest={guest} onOpen={open} />}</AnimatePresence>

        <div className="relative z-10" inert={!opened}>
          <Nav revealed={opened} />
          <main>
            <Hero revealed={opened} />
            <Marquee
              items={["Champagne", "Candlelight", "Black Tie", "Midnight Toast", `${ornament(celebrant.name)} · ${ornament(celebrant.milestone)}`, "Dancing Until Late"]}
            />
            <Details />
            <Itinerary />
            <DressCode />
            <RSVP guest={guest} />
          </main>
          <Footer />
        </div>

        {opened && <AudioToggle />}
        <Grain />
      </AudioProvider>
    </MotionConfig>
  );
}
