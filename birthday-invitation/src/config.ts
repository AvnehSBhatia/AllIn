import type { InvitationConfig } from "./types";

/**
 * ───────────────────────────────────────────────────────────────────────────
 *  EVERY DETAIL OF THE INVITATION LIVES IN THIS FILE.
 *
 *  Anything in [square brackets] is a placeholder: replace the whole thing,
 *  brackets included. "[Name]" → "Isabella".
 *
 *  The only values that are not bracketed are the ones a machine has to read
 *  (the start/end time, the time zone, links). They hold sample values and
 *  are marked SAMPLE so you can't miss them.
 * ───────────────────────────────────────────────────────────────────────────
 */
// The guest of honour. Change it here once and it updates everywhere on the page.
const NAME = "[Name]";

export const invitation = {
  celebrant: {
    name: NAME,
    // 1–2 letters pressed into the wax seal. Brackets are dropped on the seal itself.
    monogram: "[N]",
    // Reads as "the [30th] Birthday".
    milestone: "[30th]",
    // The giant numeral behind the hero. Brackets are dropped there too.
    milestoneNumber: "[30]",
  },

  hosts: {
    names: "[Host Name(s)]",
    // Used for the "Text my reply" button on the guest's confirmation pass. Set to "" to hide it.
    phone: "[+1 555 555 5555]",
    // Used for the "Email my reply" button. Set to "" to hide it.
    email: "[host@example.com]",
  },

  event: {
    // The hero reads "[Name]'s Soirée".
    word: "Soirée",
    tagline: "An evening of champagne, candlelight & celebration",
    // SAMPLE — [EVENT DATE & TIME]. ISO 8601 with the venue's UTC offset.
    // Drives the countdown, every date shown on the page and the calendar file.
    // Below: Saturday, October 23, 2027 at 8:00 PM in New York (EDT is -04:00, EST is -05:00).
    start: "2027-10-23T20:00:00-04:00",
    end: "2027-10-24T01:00:00-04:00",
    // SAMPLE — the venue's IANA time zone, e.g. "Europe/London", "America/Los_Angeles".
    timeZone: "America/New_York",
    rsvpBy: "[September 25, 2027]",
  },

  venue: {
    name: "[Venue Name]",
    address: "[Street Address]",
    city: "[City, State ZIP]",
    // Optional. What to search for on the map. Leave "" to use name + address + city.
    mapsQuery: "",
    arrival: "[Valet parking at the main entrance. Doors open at 7:45 PM.]",
  },

  // icon: "champagne" | "dinner" | "toast" | "dance" | "cake" | "farewell"
  itinerary: [
    {
      time: "8:00 PM",
      title: "Champagne Tower & Cocktails",
      description:
        "Arrive to a cascading tower of champagne, passed canapés and a live jazz trio by candlelight.",
      icon: "champagne",
    },
    {
      time: "9:30 PM",
      title: "Candlelit Dinner",
      description:
        `A seated, multi-course dinner beneath the chandeliers, with toasts from those who know ${NAME} best.`,
      icon: "dinner",
    },
    {
      time: "11:00 PM",
      title: "Midnight Toast & Afterparty",
      description:
        "The cake, one last toast to the next chapter, then the lights go low and the dance floor opens.",
      icon: "toast",
    },
    {
      time: "1:00 AM",
      title: "Carriages",
      description: "Late-night bites, one final song and a parting gift for every guest on the way out.",
      icon: "farewell",
    },
  ],

  dressCode: {
    title: "[Black Tie & Champagne Glamour]",
    summary:
      "Floor-length gowns, sharp tuxedos and a little shimmer. Dress as though the photographers are waiting at the door, because they will be.",
    palette: [
      { name: "Obsidian", hex: "#0B0B0D" },
      { name: "Champagne", hex: "#D4AF37" },
      { name: "Silk Cream", hex: "#F9F6F0" },
      { name: "Rose Gold", hex: "#B76E79" },
      { name: "Midnight", hex: "#1C2340" },
      { name: "Pearl", hex: "#E6DCCF" },
    ],
    looks: [
      {
        illustration: "gown",
        title: "The Gown",
        kicker: "Floor-length & fluid",
        description:
          "Think liquid satin, velvet and a column of sequins that catches every candle in the room.",
        details: ["Floor-length or a refined midi", "Satin, silk, velvet or sequins", "Black, champagne, ivory or rose metallic"],
      },
      {
        illustration: "tuxedo",
        title: "The Tuxedo",
        kicker: "Black tie, sharply done",
        description:
          "A classic black or midnight tuxedo. A velvet dinner jacket is warmly encouraged.",
        details: ["Black or midnight-blue tuxedo", "Velvet jackets welcome", "Bow tie, polished oxfords"],
      },
      {
        illustration: "jewels",
        title: "The Finishing Touches",
        kicker: "Gold, pearls & a little sparkle",
        description:
          "This is the night for the heirloom pearls, the statement earrings and the good watch.",
        details: ["Gold or pearl jewellery", "A metallic clutch or pocket square", "Heels or loafers you can dance in"],
      },
      {
        illustration: "mood",
        title: "The Mood",
        kicker: "Vogue gala, after midnight",
        description:
          "Old-money ease with a modern editorial edge: timeless, glamorous and never trying too hard.",
        details: ["Timeless over trendy", "One statement piece", "Confidence, always"],
      },
    ],
    embrace: ["Metallics & sequins", "Velvet, satin & silk", "Statement jewellery", "Black tie, done boldly"],
    avoid: ["Denim & sneakers", "All-white ensembles", "Casual daywear", "Visible logos"],
  },

  rsvp: {
    // Optional. Paste a form endpoint that accepts a JSON POST (Formspree, Getform, a Google Apps
    // Script web app, your own API) to receive every reply. With "" replies stay on the guest's
    // phone, and their confirmation pass offers to text or email the reply to you.
    endpoint: "",
    allowPlusOne: true,
    dietaryOptions: ["Vegetarian", "Vegan", "Gluten-Free", "Pescatarian", "Dairy-Free", "Nut Allergy", "Halal", "Kosher"],
    noteMaxLength: 500,
  },

  audio: {
    // Optional. A track you have the rights to, placed in /public (e.g. "/audio/lounge.mp3").
    // Leave "" to use the built-in lounge loop, which is generated in the browser (no file needed).
    src: "",
    label: "Lounge Session",
    // Music is always off until the guest taps the vinyl. Set true to start it when the seal is broken.
    playOnOpen: false,
  },

  portrait: {
    // Optional. A photo in /public (e.g. "/portrait.jpg"), ideally portrait 4:5. "" shows the gold artwork.
    src: "",
    alt: NAME,
  },

  site: {
    // SAMPLE — [https://your-invitation-link.com]. The address you'll text to guests; used for link previews.
    url: "",
    description: "You are cordially invited to an evening of champagne, candlelight & celebration.",
  },
} satisfies InvitationConfig;

export type Invitation = typeof invitation;
