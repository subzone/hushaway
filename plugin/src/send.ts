import { revealing, type Trip } from "./trip.ts";

/** A static page (envelope/index.html). The text is after "#", which browsers do not send to the server. */
const PAGE = "https://subzone.github.io/hushaway/";

export type Envelope = { to: "partner" | "trusted"; headline: string; lines: string[]; message: string };

/** What the recipient opens. The line count and the closing "." let the page notice a link that was cut short. */
export function envelopeLink(trip: Trip, e: Envelope): string {
  const all = [e.headline, ...e.lines];
  return `${PAGE}#${Buffer.from([trip.language + all.length, ...all, "."].join("\n")).toString("base64url")}`;
}

/** What the planner opens: a preview and the send buttons. */
export function sendLink(trip: Trip, e: Envelope): string {
  const part = (s: string) => encodeURIComponent(s).replace(/[_~()'!*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`).replace(/%20/g, "_");
  return `${PAGE}#send~${[trip.language, e.message, e.headline, ...e.lines].map(part).join("~")}~end`;
}

/** Throws on text that must not be sent; returns what the planner should look at once more. */
export function checkEnvelope(trip: Trip, e: Envelope): string[] {
  const texts = [e.headline, ...e.lines, e.message];
  if (texts.some((t) => /\d(?:[ -]?\d){12,18}/.test(t))) throw new Error("This looks like a card or account number. Leave it out: anyone with the link can read it.");
  if (e.to !== "partner" || !trip.surprise) return [];
  const bad = texts.find(revealing);
  if (bad) throw new Error(`"${bad}" could reveal the surprise to the partner. Use neutral wording.`);
  const all = texts.join("\n").toLowerCase();
  const known = [trip.destination, ...trip.options.map((o) => o.name), trip.moment?.place];
  return [...new Set(known.filter((k): k is string => !!k && all.includes(k.toLowerCase())))].map((k) => `The partner would see "${k}". Send it only if the planner wants that.`);
}
