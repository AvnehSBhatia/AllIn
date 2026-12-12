export type ItineraryIcon = "champagne" | "dinner" | "toast" | "dance" | "cake" | "farewell";
export type LookIllustration = "gown" | "tuxedo" | "jewels" | "mood";

export interface ItineraryItem {
  time: string;
  title: string;
  description: string;
  icon: ItineraryIcon;
}

export interface Swatch {
  name: string;
  hex: string;
}

export interface Look {
  illustration: LookIllustration;
  title: string;
  kicker: string;
  description: string;
  details: string[];
}

export interface InvitationConfig {
  celebrant: {
    name: string;
    monogram: string;
    milestone: string;
    milestoneNumber: string;
  };
  hosts: {
    names: string;
    phone: string;
    email: string;
  };
  event: {
    word: string;
    tagline: string;
    start: string;
    end: string;
    timeZone: string;
    rsvpBy: string;
  };
  venue: {
    name: string;
    address: string;
    city: string;
    mapsQuery: string;
    arrival: string;
  };
  itinerary: ItineraryItem[];
  dressCode: {
    title: string;
    summary: string;
    palette: Swatch[];
    looks: Look[];
    embrace: string[];
    avoid: string[];
  };
  rsvp: {
    endpoint: string;
    allowPlusOne: boolean;
    dietaryOptions: string[];
    noteMaxLength: number;
  };
  audio: {
    src: string;
    label: string;
    playOnOpen: boolean;
  };
  portrait: {
    src: string;
    alt: string;
  };
  site: {
    url: string;
    description: string;
  };
}
