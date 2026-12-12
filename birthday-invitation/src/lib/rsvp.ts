import { invitation } from "../config";
import { eventTitle, isIOS, longDate, ornament, when } from "./format";

export type Attendance = "accepts" | "declines";

export interface RsvpDraft {
  name: string;
  attendance: Attendance | "";
  plusOne: string;
  dietary: string[];
  dietaryNote: string;
  song: string;
  note: string;
}

export interface Rsvp extends Omit<RsvpDraft, "attendance"> {
  attendance: Attendance;
  code: string;
  submittedAt: string;
  delivered: boolean;
}

const STORAGE_KEY = "soiree.rsvp.v1";

export const emptyDraft = (name = ""): RsvpDraft => ({
  name,
  attendance: "",
  plusOne: "",
  dietary: [],
  dietaryNote: "",
  song: "",
  note: "",
});

export function loadRsvp(): Rsvp | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Rsvp) : null;
  } catch {
    return null;
  }
}

export function saveRsvp(rsvp: Rsvp) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rsvp));
  } catch {
    /* private mode or storage full: the pass still shows for this visit */
  }
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** e.g. "N30-7FK3": the monogram, the milestone and four characters that are hard to misread. */
export function confirmationCode() {
  const letters = ornament(invitation.celebrant.monogram).replace(/[^a-z]/gi, "").toUpperCase() || "S";
  const digits = invitation.celebrant.milestoneNumber.replace(/\D/g, "");
  const random = crypto.getRandomValues(new Uint32Array(4));
  const tail = Array.from(random, (n) => ALPHABET[n % ALPHABET.length]).join("");
  return `${letters}${digits}-${tail}`;
}

/** Sends the reply to the optional endpoint in the config. Resolves true only if it was accepted. */
export async function deliverRsvp(rsvp: Rsvp): Promise<boolean> {
  const endpoint = invitation.rsvp.endpoint.trim();
  if (!endpoint) return false;
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        event: eventTitle,
        ...rsvp,
        dietary: rsvp.dietary.join(", "),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function rsvpSummary(rsvp: Rsvp) {
  const lines = [
    `${eventTitle} · ${longDate}`,
    "",
    `${rsvp.name} ${rsvp.attendance === "accepts" ? "joyfully accepts" : "regretfully declines"}.`,
  ];
  if (rsvp.attendance === "accepts") {
    if (rsvp.plusOne) lines.push(`Plus-one: ${rsvp.plusOne}`);
    const diet = [...rsvp.dietary, rsvp.dietaryNote].filter(Boolean).join(", ");
    if (diet) lines.push(`Dietary: ${diet}`);
    if (rsvp.song) lines.push(`Song request: ${rsvp.song}`);
  }
  if (rsvp.note) lines.push("", `“${rsvp.note}”`);
  lines.push("", `Confirmation ${rsvp.code}`);
  return lines.join("\n");
}

export const smsHref = (rsvp: Rsvp) => {
  const phone = invitation.hosts.phone.replace(/[^\d+]/g, "");
  const body = encodeURIComponent(rsvpSummary(rsvp));
  return `sms:${phone}${isIOS() ? "&" : "?"}body=${body}`;
};

export const mailHref = (rsvp: Rsvp) => {
  const subject = encodeURIComponent(`RSVP · ${eventTitle} · ${rsvp.name}`);
  return `mailto:${invitation.hosts.email}?subject=${subject}&body=${encodeURIComponent(rsvpSummary(rsvp))}`;
};

export const doorsLine = `${when.weekdayShort}, ${when.monthShort} ${when.day} · ${when.time}`;
