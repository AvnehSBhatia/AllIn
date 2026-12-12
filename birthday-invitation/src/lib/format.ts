import { invitation } from "../config";

const { event, celebrant, venue } = invitation;

export const startDate = new Date(event.start);
export const endDate = new Date(event.end);
export const hasValidDate = !Number.isNaN(startDate.getTime());

/** Drops the [brackets] from a placeholder, for decorative spots like the wax seal. */
export const ornament = (value: string) => value.replace(/[[\]]/g, "").trim();

const part = (date: Date, options: Intl.DateTimeFormatOptions) => {
  try {
    return new Intl.DateTimeFormat("en-US", { timeZone: event.timeZone, ...options }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-US", options).format(date);
  }
};

const zoneName = (date: Date) => {
  try {
    return (
      new Intl.DateTimeFormat("en-US", { timeZone: event.timeZone, timeZoneName: "short" })
        .formatToParts(date)
        .find((p) => p.type === "timeZoneName")?.value ?? ""
    );
  } catch {
    return "";
  }
};

export function toRoman(value: number) {
  const table: [number, string][] = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
    [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let rest = Math.floor(value);
  let out = "";
  for (const [n, numeral] of table) {
    while (rest >= n) {
      out += numeral;
      rest -= n;
    }
  }
  return out;
}

export const when = hasValidDate
  ? {
      weekday: part(startDate, { weekday: "long" }),
      weekdayShort: part(startDate, { weekday: "short" }),
      month: part(startDate, { month: "long" }),
      monthShort: part(startDate, { month: "short" }),
      day: part(startDate, { day: "numeric" }),
      year: part(startDate, { year: "numeric" }),
      time: part(startDate, { hour: "numeric", minute: "2-digit" }),
      endTime: part(endDate, { hour: "numeric", minute: "2-digit" }),
      zone: zoneName(startDate),
    }
  : {
      weekday: "[Weekday]", weekdayShort: "[Day]", month: "[Month]", monthShort: "[Mon]", day: "[DD]",
      year: "[YYYY]", time: "[Time]", endTime: "[Late]", zone: "",
    };

export const longDate = `${when.weekday}, ${when.month} ${when.day}, ${when.year}`;
export const romanYear = hasValidDate ? toRoman(Number(when.year)) : "";

export const eventTitle = `${celebrant.name}'s ${event.word}`;
export const fullLocation = [venue.name, venue.address, venue.city].filter(Boolean).join(", ");
export const mapsQuery = venue.mapsQuery || fullLocation;

export const isIOS = () =>
  typeof navigator !== "undefined" &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
