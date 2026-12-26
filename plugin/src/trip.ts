import { z } from "zod";

const localTime = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/, "Use local time as YYYY-MM-DDTHH:mm")
  .refine((s) => isRealDate(s.slice(0, 10)), "Not a real calendar date");
export const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")
  .refine(isRealDate, "Not a real calendar date");
const timeZone = z.string().refine((tz) => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}, "Use an IANA time zone, for example Europe/Athens");
const httpsUrl = z.string().refine((u) => URL.canParse(u) && new URL(u).protocol === "https:", "Use an https link");
const money = z.number().nonnegative();

function isRealDate(s: string) {
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export const detailsFields = {
  occasion: z.enum(["weekend", "anniversary", "proposal", "honeymoon"]),
  title: z.string().min(1).max(80).describe("Neutral name. In surprise mode it must not reveal the occasion, because it appears in the partner page and calendar."),
  surprise: z.boolean().describe("True when the partner must not find out"),
  language: z.enum(["sr", "en"]).describe("Language of the pages: sr for Serbian speakers, otherwise en"),
  startDate: day.optional(),
  endDate: day.optional(),
  origin: z.string().optional().describe("Departure city"),
  destination: z.string().optional(),
  budget: money.optional().describe("Total for two"),
  currency: z.string().regex(/^[A-Z]{3}$/).describe("ISO code, for example EUR"),
  notes: z.string().optional().describe("Tastes, must-haves, things to avoid. Planner only."),
};

export const optionInput = z.object({
  kind: z.enum(["hotel", "flight", "place", "other"]),
  name: z.string().min(1),
  price: money.optional().describe("Total for two for the whole stay or trip, not per night"),
  currency: z.string().regex(/^[A-Z]{3}$/).optional(),
  url: httpsUrl.optional().describe("Link where the user can book"),
  source: z.string().min(1).describe("Where the data came from, for example Kiwi or trivago"),
  cancellation: z.string().optional().describe("Terms exactly as the source states them. Omit if unknown."),
  details: z.string().optional(),
  partnerText: z.string().optional().describe("What the partner may see about this. Omit to hide it."),
});

export const scheduleInput = z.object({
  start: localTime,
  end: localTime,
  timeZone,
  endTimeZone: timeZone.optional().describe("Only when the end is in another zone, such as a flight"),
  title: z.string().min(1),
  place: z.string().optional(),
  notes: z.string().optional(),
  partnerText: z.string().optional().describe("What the partner may see. Omit to hide the item."),
});

export const momentInput = z.object({
  description: z.string().min(1).max(140).describe("One short sentence, shown large"),
  notes: z.string().max(400).optional().describe("Practical details for the planner"),
  start: localTime,
  timeZone,
  place: z.string().min(1),
  backupStart: localTime.optional(),
  backupPlace: z.string().optional(),
});

export type ScheduleItem = z.infer<typeof scheduleInput>;
export type Moment = z.infer<typeof momentInput>;
export type Option = z.infer<typeof optionInput> & { id: string; selected: boolean; checkedAt: string; image?: string };
export type SpecialRequest = {
  id: string;
  what: string;
  supplier?: string;
  message?: string;
  status: "draft" | "requested" | "confirmed" | "declined";
  supplierReply?: string;
};
export type Trip = {
  id: string;
  occasion: "weekend" | "anniversary" | "proposal" | "honeymoon";
  title: string;
  surprise: boolean;
  language: "sr" | "en";
  startDate?: string;
  endDate?: string;
  origin?: string;
  destination?: string;
  budget?: number;
  currency: string;
  notes?: string;
  moment?: Moment;
  options: Option[];
  schedule: ScheduleItem[];
  requests: SpecialRequest[];
  createdAt: string;
  exportFolder?: string;
};

const REVEALING =
  /propos|engage|\bring\b|marry|marriage|wedding|honeymoon|anniversar|surpris|prosid|zaprosi|veridb|prsten|vencanj|svadb|godisnjic|medeni|iznenad|просид|запроси|веридб|прстен|венчањ|свадб|годишњиц|медени|изненађ/i;

export function revealing(text: string): boolean {
  return REVEALING.test(text) || REVEALING.test(text.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
}

/** Throws when the stored details contradict each other or would leak the surprise. */
export function assertValid(trip: Trip) {
  if (trip.startDate && trip.endDate && trip.endDate < trip.startDate) throw new Error("endDate is before startDate.");
  if (trip.surprise) {
    const shared = [trip.title, ...trip.options.map((o) => o.partnerText), ...trip.schedule.map((s) => s.partnerText)];
    for (const text of shared) {
      if (text && revealing(text)) {
        throw new Error(`"${text}" could reveal the surprise to the partner. Use neutral wording.`);
      }
    }
  }
  for (const item of trip.schedule) {
    if (endOf(item) <= startOf(item)) throw new Error(`"${item.title}" ends before it starts.`);
  }
}

/** Converts a local wall-clock time in an IANA zone to an instant. */
export function toInstant(local: string, zone: string): Date {
  const wall = Date.parse(`${local}:00Z`);
  const offsetAt = (t: number) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
      }).formatToParts(t).map((x) => [x.type, x.value]),
    );
    return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:${p.second}Z`) - t;
  };
  const guess = wall - offsetAt(wall);
  return new Date(wall - offsetAt(guess));
}
export const startOf = (i: ScheduleItem) => toInstant(i.start, i.timeZone);
export const endOf = (i: ScheduleItem) => toInstant(i.end, i.endTimeZone ?? i.timeZone);

/** Problems the assistant should raise with the planner. */
export function warnings(trip: Trip, now = new Date()): string[] {
  const out: string[] = [];
  const picked = trip.options.filter((o) => o.selected);

  const items = [...trip.schedule].sort((a, b) => +startOf(a) - +startOf(b));
  for (let i = 1; i < items.length; i++) {
    if (startOf(items[i]) < endOf(items[i - 1])) out.push(`"${items[i - 1].title}" overlaps "${items[i].title}".`);
  }
  if (trip.startDate && trip.endDate) {
    for (const i of items) {
      if (i.start.slice(0, 10) < trip.startDate || i.start.slice(0, 10) > trip.endDate) out.push(`"${i.title}" is outside the trip dates.`);
    }
  }

  if (trip.occasion === "proposal" && !trip.moment) out.push("The proposal moment is not planned yet.");
  if (trip.moment && !(trip.moment.backupPlace && trip.moment.backupStart)) out.push("The moment has no backup time and place.");

  const priced = picked.filter((o) => o.price !== undefined);
  const total = priced.filter((o) => (o.currency ?? trip.currency) === trip.currency).reduce((s, o) => s + o.price!, 0);
  if (trip.budget !== undefined && total > trip.budget) out.push(`Selected options cost ${total} ${trip.currency}, over the budget of ${trip.budget}.`);
  for (const o of priced) {
    if ((o.currency ?? trip.currency) !== trip.currency) out.push(`"${o.name}" is priced in ${o.currency} and is not in the total.`);
  }
  for (const o of picked) {
    if (o.price === undefined && o.kind !== "place") out.push(`"${o.name}" has no price.`);
    if (+now - Date.parse(o.checkedAt) > 24 * 3600_000 && o.price !== undefined) out.push(`The price of "${o.name}" is over 24 hours old. Check it again.`);
    if (o.kind === "hotel" && !o.cancellation) out.push(`Cancellation terms for "${o.name}" are unknown.`);
  }
  for (const r of trip.requests) {
    if (r.status !== "confirmed") out.push(`Special request "${r.what}" is ${r.status}.`);
  }
  return out;
}
