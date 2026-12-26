import { randomBytes } from "node:crypto";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { Option } from "./trip.ts";

/**
 * Searches run here, not in the conversation: one raw result is 40-60 thousand characters,
 * and the model needs only a short list. Full details stay here until an option is saved by ref.
 */
export type Found = Omit<Option, "id" | "selected" | "partnerText">;
const found = new Map<string, Found>();

export function fromRef(ref: string): Found {
  const option = found.get(ref);
  if (!option) throw new Error(`Unknown ref "${ref}". Refs last until the plugin restarts, so search again.`);
  return option;
}

function keep(option: Found): string {
  const ref = randomBytes(3).toString("hex");
  found.set(ref, option);
  if (found.size > 500) found.delete(found.keys().next().value!);
  return ref;
}

async function callRemote(url: string, name: string, args: Record<string, unknown>): Promise<any> {
  const client = new Client({ name: "hushaway", version: "0.4.0" });
  try {
    await client.connect(new StreamableHTTPClientTransport(new URL(url)));
    const result = await client.callTool({ name, arguments: args }, undefined, { timeout: 45_000 });
    if (result.isError) throw new Error(JSON.stringify(result.content).slice(0, 300));
    if (!result.structuredContent) throw new Error("The reply had an unknown format.");
    return result.structuredContent;
  } catch (e) {
    throw new Error(`Search at ${new URL(url).hostname} failed: ${(e as Error).message}`);
  } finally {
    await client.close().catch(() => {});
  }
}

const compact = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ""));

export type FlightQuery = {
  from: string; to: string; departDate: string; returnDate?: string; flexDays: number;
  currency: string; maxStops?: number; allowSelfTransfer: boolean; limit: number;
};

export async function searchFlights(q: FlightQuery) {
  const dmy = (d: string) => d.split("-").reverse().join("/");
  const args = compact({
    flyFrom: q.from, flyTo: q.to, departureDate: dmy(q.departDate), departureDateFlexDays: q.flexDays,
    returnDate: q.returnDate && dmy(q.returnDate), returnDateFlexDays: q.returnDate ? q.flexDays : undefined,
    adults: 2, currency: q.currency, max_sector_stopovers: q.maxStops, allow_self_transfer: q.allowSelfTransfer,
  });
  // Kiwi often answers "Something went wrong" to a request that works a second later.
  let data: any;
  for (let attempt = 1; ; attempt++) {
    data = await callRemote("https://mcp.kiwi.com", "search-flight", args);
    if (!data.error) break;
    if (attempt === 6) throw new Error("Kiwi.com is not answering flight searches right now. Several retries were already made, so try again later.");
    await new Promise((r) => setTimeout(r, attempt * 700));
  }
  const leg = (l: any) => l && `${l.departureTime.slice(0, 16)} > ${l.arrivalTime.slice(0, 16)}, ${l.route.join("-")}, ${[...new Set(l.segments.map((s: any) => s.carrierName))].join(" + ")}`;
  const flights = (data.itineraries as any[]).slice(0, q.limit).map((f) => {
    const out = leg(f.outbound), back = leg(f.inbound);
    const cabinBags = f.baggage?.cabinBag ?? 0;
    const first = f.outbound.segments[0], last = f.outbound.segments.at(-1);
    const ref = keep({
      kind: "flight",
      name: `${first.fromCity} – ${last.toCity}, ${[...new Set(f.outbound.segments.map((s: any) => s.carrierName))].join(" + ")}`,
      price: f.price, currency: data.currency, url: f.bookingUrl, source: "Kiwi.com", checkedAt: new Date().toISOString(),
      details: [out, back, `Cabin bags for two: ${cabinBags}`].filter(Boolean).join("\n"),
      image: /^[\w-]+$/.test(f.imageId ?? "") ? `https://images.kiwi.com/photos/600x600/${f.imageId}.jpg` : undefined,
    });
    return compact({ ref, price: f.price, out, back, cabinBags });
  });
  return { currency: data.currency, priceFor: "two adults, whole trip", flights, more: Math.max(0, data.itineraries.length - flights.length) };
}

export type HotelQuery = {
  latitude: number; longitude: number; arrival: string; departure: string; currency: string; market: string;
  maxPricePerStay?: number; freeCancellation?: boolean; breakfast?: boolean; spa?: boolean; minStars?: number; limit: number;
};

/** "1.115€" and "$1,115.50" both occur, depending on the market. */
export function parsePrice(text: string): number | undefined {
  const digits = String(text).replace(/[^\d.,]/g, "");
  if (!/\d/.test(digits)) return undefined;
  const cents = /[.,](\d{2})$/.exec(digits);
  const whole = (cents ? digits.slice(0, -3) : digits).replace(/[.,]/g, "");
  return Number(whole) + (cents ? Number(cents[1]) / 100 : 0);
}

export async function searchHotels(q: HotelQuery) {
  const flags = compact({ freeCancellation: q.freeCancellation || undefined, breakfastIncluded: q.breakfast || undefined, spa: q.spa || undefined });
  const stars = q.minStars ? Object.fromEntries([1, 2, 3, 4, 5].filter((n) => n >= q.minStars!).map((n) => [`${n}star`, true])) : undefined;
  const data = await callRemote("https://mcp.trivago.com/mcp", "trivago-accommodation-radius-search", compact({
    latitude: q.latitude, longitude: q.longitude, arrival: q.arrival, departure: q.departure, adults: 2, rooms: 1,
    country: q.market, currency: q.currency, language: "EN_GB", filters: Object.keys(flags).length ? flags : undefined, hotel_rating: stars,
    price_range: q.maxPricePerStay ? { maxPrice: Math.floor(q.maxPricePerStay), budgetType: "PRICE_PER_STAY" } : undefined,
  }));
  const all = (data.accommodations ?? data.output) as any[] | undefined;
  if (!Array.isArray(all)) throw new Error("trivago replied in an unknown format.");

  const hotels = all.flatMap((h) => {
    const deals = (h.deals as any[] ?? [])
      .map((d) => ({ ...d, total: parsePrice(d.price_per_stay), terms: (d.price_attributes ?? []).map((a: any) => a.name) as string[], ids: (d.price_attributes ?? []).map((a: any) => a.id) as string[] }))
      .filter((d) => d.total && !d.ids.includes("trivagoMemberExclusive") && (!q.freeCancellation || d.ids.includes("freeCancellation")) && (!q.maxPricePerStay || d.total <= q.maxPricePerStay))
      .sort((a, b) => a.total - b.total);
    return deals.length ? [{ h, deal: deals[0], rating: Number(h.review_rating) || 0 }] : [];
  }).sort((a, b) => b.rating - a.rating || a.deal.total - b.deal.total);

  const rows = hotels.slice(0, q.limit).map(({ h, deal }) => {
    const ref = keep({
      kind: "hotel", name: h.accommodation_name, price: deal.total, currency: deal.currency, url: deal.deal_url,
      source: `trivago, ${deal.advertiser}`, checkedAt: new Date().toISOString(),
      cancellation: deal.ids.includes("freeCancellation") ? "Free cancellation (check the deadline before paying)" : undefined,
      details: [`${h.arrival} > ${h.departure}`, h.distance || h.country_city, h.review_rating && `Guest rating ${h.review_rating} (${h.review_count})`, deal.terms.filter((t: string) => t !== "Free cancellation").join(", ")].filter(Boolean).join("\n"),
      image: h.main_image,
    });
    return compact({ ref, name: h.accommodation_name, stars: h.hotel_rating || undefined, rating: h.review_rating, reviews: h.review_count, price: deal.total, site: deal.advertiser, terms: deal.terms.join(", "), area: h.distance });
  });
  return { currency: q.currency, priceFor: "two adults, whole stay", hotels: rows, more: Math.max(0, hotels.length - rows.length) };
}
