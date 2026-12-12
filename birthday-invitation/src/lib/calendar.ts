import { invitation } from "../config";
import { endDate, eventTitle, fullLocation, hasValidDate, mapsQuery, startDate } from "./format";

const pad = (n: number) => String(n).padStart(2, "0");

/** "[Name]'s Soirée" → "names-soiree" */
const slug = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]/g, "").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();

const icsStamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

/** RFC 5545 asks for lines of at most 75 octets; continuation lines start with a space. */
const fold = (line: string) => {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  out.push(rest);
  return out.join("\r\n");
};

const description = () => {
  const lines = [
    invitation.event.tagline,
    `Attire: ${invitation.dressCode.title}`,
    `Kindly reply by ${invitation.event.rsvpBy}`,
    invitation.venue.arrival,
  ];
  if (invitation.site.url) lines.push(invitation.site.url);
  return lines.filter(Boolean).join("\n");
};

export function buildICS() {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Soiree Invitation//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${icsStamp(startDate)}-${slug(eventTitle)}@soiree`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(startDate)}`,
    `DTEND:${icsStamp(endDate)}`,
    `SUMMARY:${escapeText(eventTitle)}`,
    `LOCATION:${escapeText(fullLocation)}`,
    `DESCRIPTION:${escapeText(description())}`,
    ...(invitation.site.url ? [`URL:${invitation.site.url}`] : []),
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeText(`Tomorrow: ${eventTitle}`)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function downloadICS() {
  if (!hasValidDate) return;
  const blob = new Blob([buildICS()], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug(eventTitle) || "soiree"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export const googleCalendarUrl = () => {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle,
    dates: `${icsStamp(startDate)}/${icsStamp(endDate)}`,
    details: description(),
    location: fullLocation,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
};

export const outlookCalendarUrl = () => {
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: eventTitle,
    startdt: startDate.toISOString(),
    enddt: endDate.toISOString(),
    location: fullLocation,
    body: description(),
  });
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
};

export const googleMapsUrl = () => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
export const appleMapsUrl = () => `https://maps.apple.com/?q=${encodeURIComponent(mapsQuery)}`;
export const mapEmbedUrl = () => `https://maps.google.com/maps?q=${encodeURIComponent(mapsQuery)}&z=15&output=embed`;
