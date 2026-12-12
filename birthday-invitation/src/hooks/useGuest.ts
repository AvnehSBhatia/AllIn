/**
 * Personal links: add ?guest=Eleanor%20Vance (or ?to=…) to the invitation URL and the envelope is
 * addressed to that guest and the RSVP form is filled in with their name.
 */
export function guestFromUrl() {
  if (typeof window === "undefined") return "";
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("guest") ?? params.get("to") ?? "";
  return raw.replace(/\s+/g, " ").trim().slice(0, 60);
}
