import { randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { fetchImages } from "./images.ts";
import { renderCalendar, renderPage } from "./render.ts";
import { fromRef, searchFlights, searchHotels } from "./search.ts";
import { checkEnvelope, envelopeLink, renderSendPage } from "./send.ts";
import { deleteTrip, listTrips, loadTrip, saveExport, saveTrip } from "./store.ts";
import { assertValid, day, detailsFields, momentInput, optionInput, scheduleInput, warnings, type Trip } from "./trip.ts";

const server = new McpServer({ name: "hushaway", version: "0.5.0" });
const newId = (bytes = 3) => randomBytes(bytes).toString("hex");
const tripId = z.string().describe("Trip id");
const audience = z.enum(["planner", "partner"]);
const line = z.string().trim().min(1).regex(/^[^\r\n]*$/, "Use one line");

const reply = (data: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(data) }] });

/** Replies stay small: everything returned here is read again on every later step of the conversation. */
function change(id: string, edit: (trip: Trip) => object | void) {
  const trip = loadTrip(id);
  const extra = edit(trip);
  assertValid(trip);
  saveTrip(trip);
  return reply({ saved: true, ...extra, warnings: warnings(trip) });
}

/** The open project folder, so the app can show the files. Falls back to the data folder. */
async function projectFolder(): Promise<string | undefined> {
  if (server.server.getClientCapabilities()?.roots) {
    const root = await server.server.listRoots(undefined, { timeout: 3000 }).then((r) => r.roots[0]?.uri, () => undefined);
    if (root?.startsWith("file:")) return fileURLToPath(root);
  }
  const folder = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  return folder === "/" || folder === homedir() ? undefined : folder;
}

const read = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const search = { readOnlyHint: true, destructiveHint: false, openWorldHint: true };
const write = { readOnlyHint: false, destructiveHint: false, openWorldHint: false };

server.registerTool("create_trip", {
  title: "Create trip",
  description: "Start a trip for two: weekend getaway, anniversary, proposal, or honeymoon.",
  inputSchema: { ...detailsFields, currency: detailsFields.currency.default("EUR"), language: detailsFields.language.default("en") },
  annotations: write,
}, async (input) => {
  const trip: Trip = { ...input, id: newId(6), options: [], schedule: [], requests: [], createdAt: new Date().toISOString() };
  assertValid(trip);
  saveTrip(trip);
  return reply({ tripId: trip.id });
});

server.registerTool("update_trip", {
  title: "Update trip",
  description: "Change trip details. Only the fields you pass are changed.",
  inputSchema: { tripId, changes: z.object(detailsFields).partial() },
  annotations: write,
}, async ({ tripId, changes }) => change(tripId, (t) => void Object.assign(t, changes)));

server.registerTool("get_trip", {
  title: "Get trip",
  description: "The full trip. Long: use it only to continue a trip from an earlier conversation. For the planner only.",
  inputSchema: { tripId },
  annotations: read,
}, async ({ tripId }) => {
  const trip = loadTrip(tripId);
  const { exportFolder: _, ...rest } = trip;
  return reply({ trip: { ...rest, options: trip.options.map(({ url: _u, image: _i, ...o }) => o) }, warnings: warnings(trip) });
});

server.registerTool("list_trips", {
  title: "List trips",
  description: "Saved trips on this computer.",
  inputSchema: {},
  annotations: read,
}, async () => reply(listTrips().map(({ id, title, startDate, endDate, destination }) => ({ id, title, startDate, endDate, destination }))));

server.registerTool("search_flights", {
  title: "Search flights",
  description: "Live flights for two adults (Kiwi.com), cheapest first. Save the ones worth keeping with save_options and their ref.",
  inputSchema: {
    from: z.string().describe("City or airport code"), to: z.string(), departDate: day, returnDate: day.optional(),
    flexDays: z.number().int().min(0).max(5).default(0), currency: z.string().length(3).default("EUR"),
    maxStops: z.number().int().min(0).max(2).optional(),
    allowSelfTransfer: z.boolean().default(false).describe("Separate tickets: a missed connection is the traveler's loss"),
    limit: z.number().int().min(1).max(10).default(4),
  },
  annotations: search,
}, async (q) => reply(await searchFlights(q)));

server.registerTool("search_hotels", {
  title: "Search hotels",
  description: "Live hotel prices for two adults near a point (trivago), best guest rating first, lowest matching deal for each. Save the ones worth keeping with save_options and their ref.",
  inputSchema: {
    latitude: z.number().min(-90).max(90), longitude: z.number().min(-180).max(180), arrival: day, departure: day,
    maxPricePerStay: z.number().positive().optional().describe("For the whole stay"), minStars: z.number().int().min(1).max(5).optional(),
    freeCancellation: z.boolean().optional(), breakfast: z.boolean().optional(), spa: z.boolean().optional(),
    currency: z.string().length(3).default("EUR"), market: z.string().length(2).describe("Two-letter code of the country the user lives in"),
    limit: z.number().int().min(1).max(10).default(5),
  },
  annotations: search,
}, async (q) => reply(await searchHotels(q)));

server.registerTool("save_options", {
  title: "Save options",
  description: "Save search results by ref, or a place or offer you found elsewhere with its details. Never estimate a price.",
  inputSchema: {
    tripId,
    found: z.array(z.object({ ref: z.string(), selected: z.boolean().default(false), partnerText: z.string().optional().describe("What the partner may see. Omit to hide it.") })).max(20).default([]),
    other: z.array(optionInput.extend({ selected: z.boolean().default(false) })).max(20).default([]),
  },
  annotations: write,
}, async ({ tripId, found, other }) => change(tripId, (t) => {
  if (!found.length && !other.length) throw new Error("Pass at least one option in `found` or `other`.");
  const added = [
    ...found.map(({ ref, ...o }) => ({ ...fromRef(ref), ...o, id: newId() })),
    ...other.map((o) => ({ ...o, id: newId(), checkedAt: new Date().toISOString() })),
  ];
  t.options.push(...added);
  return { options: added.map(({ id, name }) => ({ id, name })) };
}));

server.registerTool("update_option", {
  title: "Update option",
  description: "Select or unselect an option, refresh its price, or change what the partner sees.",
  inputSchema: {
    tripId, optionId: z.string(), selected: z.boolean().optional(),
    freshRef: z.string().optional().describe("Ref of the same flight or hotel from a new search. Replaces price, link, and terms."),
    freshPrice: z.number().nonnegative().optional().describe("Only a price just seen at the source"),
    cancellation: z.string().optional(), partnerText: z.string().nullable().optional().describe("null hides it from the partner"),
  },
  annotations: write,
}, async ({ tripId, optionId, selected, freshRef, freshPrice, cancellation, partnerText }) => change(tripId, (t) => {
  const o = t.options.find((x) => x.id === optionId);
  if (!o) throw new Error("Unknown option id.");
  const before = o.price;
  if (freshRef) Object.assign(o, { cancellation: undefined }, fromRef(freshRef));
  if (selected !== undefined) o.selected = selected;
  if (cancellation !== undefined) o.cancellation = cancellation;
  if (partnerText !== undefined) o.partnerText = partnerText ?? undefined;
  if (freshPrice !== undefined) { o.price = freshPrice; o.checkedAt = new Date().toISOString(); }
  return o.price === before ? undefined : { priceBefore: before, priceNow: o.price };
}));

server.registerTool("remove_option", {
  title: "Remove option",
  description: "Remove one saved option.",
  inputSchema: { tripId, optionId: z.string() },
  annotations: { ...write, destructiveHint: true },
}, async ({ tripId, optionId }) => change(tripId, (t) => {
  if (!t.options.some((o) => o.id === optionId)) throw new Error("Unknown option id.");
  t.options = t.options.filter((o) => o.id !== optionId);
}));

server.registerTool("set_schedule", {
  title: "Set schedule",
  description: "Replace the whole schedule. Include transfers and rest. Times are local to the place.",
  inputSchema: { tripId, items: z.array(scheduleInput).max(200) },
  annotations: { ...write, destructiveHint: true },
}, async ({ tripId, items }) => change(tripId, (t) => void (t.schedule = items)));

server.registerTool("set_moment", {
  title: "Set the moment",
  description: "Set the key moment of the trip and its backup time and place. Never shown to the partner.",
  inputSchema: { tripId, moment: momentInput },
  annotations: write,
}, async ({ tripId, moment }) => change(tripId, (t) => void (t.moment = moment)));

server.registerTool("save_request", {
  title: "Save special request",
  description: "Track a request such as a photographer, flowers, or private dinner. This does not contact anyone. Use confirmed only with the supplier's actual reply.",
  inputSchema: {
    tripId, requestId: z.string().optional().describe("Omit to create a new request"),
    what: z.string().optional(), supplier: z.string().optional(),
    message: z.string().optional().describe("Draft message for the planner to send"),
    status: z.enum(["draft", "requested", "confirmed", "declined"]).optional(),
    supplierReply: z.string().optional(),
  },
  annotations: write,
}, async ({ tripId, requestId, ...fields }) => change(tripId, (t) => {
  let r = t.requests.find((x) => x.id === requestId);
  if (!r) {
    if (requestId) throw new Error("Unknown request id.");
    if (!fields.what) throw new Error("A new request needs `what`.");
    r = { id: newId(), what: fields.what, status: "draft" };
    t.requests.push(r);
  }
  for (const [k, v] of Object.entries(fields)) if (v !== undefined) Object.assign(r, { [k]: v });
  if (r.status === "confirmed" && !r.supplierReply) throw new Error("Add the supplier's reply before marking this confirmed.");
  return { requestId: r.id };
}));

server.registerTool("create_proposal_page", {
  title: "Create trip page",
  description: "Write a web page file with the trip. The partner version contains only the title and text saved as partnerText.",
  inputSchema: { tripId, audience, partnerSeesDates: z.boolean().default(false).describe("Show dates and times on the partner page. Only when the planner agrees.") },
  annotations: { ...write, openWorldHint: true },
}, async ({ tripId, audience, partnerSeesDates }) => {
  const trip = loadTrip(tripId);
  const images = audience === "planner" ? await fetchImages(trip.options.flatMap((o) => o.image ?? [])) : {};
  return reply({ file: saveExport(trip, audience, "html", renderPage(trip, audience, partnerSeesDates, images), await projectFolder()), warnings: audience === "planner" ? warnings(trip) : undefined });
});

server.registerTool("create_envelope_link", {
  title: "Create envelope link",
  description: "Make a link that opens as a sealed envelope, and a page with WhatsApp, Viber, and email buttons for it. This sends nothing. Anyone with the link can read the text, so pass only text the planner approved.",
  inputSchema: {
    tripId,
    to: z.enum(["partner", "trusted"]).describe("partner: only the teaser. trusted: a friend or relative who may know the booking."),
    headline: line.max(80),
    lines: z.array(line.max(160)).max(8).default([]),
    message: line.max(140).describe("Short text sent with the link. The recipient reads it before opening the envelope."),
  },
  annotations: write,
}, async ({ tripId, ...envelope }) => {
  const trip = loadTrip(tripId);
  const warnings = checkEnvelope(trip, envelope);
  const file = saveExport(trip, "planner", `send-${envelope.to}.html`, renderSendPage(trip, envelope), await projectFolder());
  return reply({ file, link: envelopeLink(trip, envelope), warnings });
});

server.registerTool("export_calendar", {
  title: "Export calendar",
  description: "Write an .ics calendar file. In a surprise trip all titles are neutral, in the planner version too.",
  inputSchema: { tripId, audience },
  annotations: write,
}, async ({ tripId, audience }) => {
  const trip = loadTrip(tripId);
  if (!trip.schedule.length) throw new Error("The schedule is empty. Use set_schedule first.");
  return reply({ file: saveExport(trip, audience, "ics", renderCalendar(trip, audience), await projectFolder()) });
});

server.registerTool("delete_trip", {
  title: "Delete trip",
  description: "Permanently delete a trip and its exported files. Ask the user first.",
  inputSchema: { tripId },
  annotations: { ...write, destructiveHint: true },
}, async ({ tripId }) => {
  deleteTrip(tripId);
  return reply({ deleted: tripId });
});

await server.connect(new StdioServerTransport());
