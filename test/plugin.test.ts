import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { after, before, test } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { ListRootsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { runInNewContext } from "node:vm";
import { parsePrice } from "../plugin/src/search.ts";
import { toInstant } from "../plugin/src/trip.ts";

const data = mkdtempSync(join(tmpdir(), "travel-test-"));
const project = join(data, "project");
const client = new Client({ name: "test", version: "1" }, { capabilities: { roots: {} } });
client.setRequestHandler(ListRootsRequestSchema, async () => ({ roots: [{ uri: pathToFileURL(project).href }] }));

before(() => client.connect(new StdioClientTransport({
  command: process.execPath, args: ["plugin/server.mjs"], env: { PATH: process.env.PATH!, HUSHAWAY_DATA: data },
})));
after(async () => {
  await client.close();
  rmSync(data, { recursive: true });
});

async function call(name: string, args: Record<string, unknown> = {}) {
  const r = (await client.callTool({ name, arguments: args })) as { isError?: boolean; content: { text: string }[] };
  if (r.isError) throw new Error(r.content[0].text);
  return JSON.parse(r.content[0].text);
}
const newTrip = async (extra = {}) =>
  (await call("create_trip", { occasion: "proposal", title: "Vikend u maju", surprise: true, startDate: "2027-05-14", endDate: "2027-05-17", budget: 1000, ...extra })).tripId as string;

test("local times convert to UTC, including the day summer time starts", () => {
  assert.equal(toInstant("2027-05-15T19:30", "Europe/Athens").toISOString(), "2027-05-15T16:30:00.000Z");
  assert.equal(toInstant("2027-01-15T19:30", "Europe/Belgrade").toISOString(), "2027-01-15T18:30:00.000Z");
  assert.equal(toInstant("2027-03-28T03:30", "Europe/Belgrade").toISOString(), "2027-03-28T01:30:00.000Z");
});

test("partner page and both calendars never contain planner details", async () => {
  const tripId = await newTrip({ notes: "SECRET-notes", destination: "SECRET-destination" });
  const { options } = await call("save_options", { tripId, other: [
    { kind: "hotel", name: "SECRET-hotel", price: 700, url: "https://example.com/SECRET", source: "SECRET-source", details: "SECRET-details", cancellation: "SECRET-terms", partnerText: "Lep hotel uz more" },
    { kind: "flight", name: "SECRET-flight", price: 200, source: "Kiwi" },
  ] });
  for (const o of options) await call("update_option", { tripId, optionId: o.id, selected: true });
  await call("set_moment", { tripId, moment: { description: "SECRET-moment", start: "2027-05-15T19:30", timeZone: "Europe/Athens", place: "SECRET-place" } });
  await call("save_request", { tripId, what: "SECRET-photographer", supplier: "SECRET-supplier" });
  await call("set_schedule", { tripId, items: [
    { start: "2027-05-15T19:00", end: "2027-05-15T20:00", timeZone: "Europe/Athens", title: "SECRET-title", place: "SECRET-where", notes: "SECRET-note" },
    { start: "2027-05-15T21:00", end: "2027-05-15T23:00", timeZone: "Europe/Athens", title: "SECRET-dinner", partnerText: "Večera" },
  ] });
  const files: string[] = [
    (await call("create_proposal_page", { tripId, audience: "partner" })).file,
    (await call("export_calendar", { tripId, audience: "partner" })).file,
    (await call("export_calendar", { tripId, audience: "planner" })).file,
  ];
  for (const f of files) assert.doesNotMatch(f + readFileSync(f, "utf8"), /SECRET/, f);
  const partner = readFileSync(files[0], "utf8");
  assert.match(partner, /Lep hotel uz more/);
  assert.match(partner, /Večera/);
  assert.doesNotMatch(partner.split("</head>")[1], /700|EUR|€|19:00|21:00|2027/);
  const dated = await call("create_proposal_page", { tripId, audience: "partner", partnerSeesDates: true });
  assert.match(readFileSync(dated.file, "utf8"), /21:00/);
  assert.equal(readFileSync(files[1], "utf8").match(/BEGIN:VEVENT/g)!.length, 1);
  assert.match(readFileSync(files[2], "utf8"), /DTSTART:20270515T160000Z/);
  assert.match(readFileSync((await call("create_proposal_page", { tripId, audience: "planner" })).file, "utf8"), /SECRET-hotel/);
});

test("wording that reveals a surprise is refused", async () => {
  for (const title of ["Prosidba u Rimu", "Naša godišnjica", "Medeni mesec", "Просидба", "Our engagement"]) {
    await assert.rejects(newTrip({ title }), /reveal/);
  }
  const tripId = await newTrip({ surprise: false, title: "Medeni mesec", occasion: "honeymoon" });
  await assert.rejects(call("update_trip", { tripId, changes: { surprise: true } }), /reveal/);
});

test("a weekend trip needs no big moment", async () => {
  const tripId = await newTrip({ occasion: "weekend", title: "Two days away" });
  const { warnings } = await call("set_schedule", { tripId, items: [{ start: "2027-05-15T10:00", end: "2027-05-15T12:00", timeZone: "Europe/Rome", title: "Walk" }] });
  assert.ok(!(warnings ?? []).some((w: string) => /moment|backup/.test(w)));
});

test("warnings cover budget, overlap, backup, and unconfirmed requests", async () => {
  const tripId = await newTrip();
  const { options } = await call("save_options", { tripId, other: [{ kind: "hotel", name: "H", price: 1200, source: "trivago" }] });
  await call("update_option", { tripId, optionId: options[0].id, selected: true });
  await call("set_moment", { tripId, moment: { description: "x", start: "2027-05-15T19:30", timeZone: "Europe/Rome", place: "y" } });
  await call("save_request", { tripId, what: "Cveće" });
  const { warnings } = await call("set_schedule", { tripId, items: [
    { start: "2027-05-15T10:00", end: "2027-05-15T12:00", timeZone: "Europe/Rome", title: "A" },
    { start: "2027-05-15T11:00", end: "2027-05-15T13:00", timeZone: "Europe/Rome", title: "B" },
  ] });
  for (const pattern of [/over the budget/, /overlaps/, /no backup/, /Cveće.*draft/, /Cancellation terms/]) {
    assert.ok(warnings.some((w: string) => pattern.test(w)), String(pattern));
  }
});

test("bad input is refused without changing the trip", async () => {
  const tripId = await newTrip();
  await assert.rejects(call("set_schedule", { tripId, items: [{ start: "2027-05-15T12:00", end: "2027-05-15T11:00", timeZone: "Europe/Rome", title: "A" }] }), /ends before/);
  await assert.rejects(call("save_options", { tripId, other: [{ kind: "hotel", name: "H", source: "x", url: "http://example.com" }] }), /https/);
  await assert.rejects(call("update_trip", { tripId, changes: { startDate: "2027-02-30" } }), /real calendar date/);
  await assert.rejects(call("save_request", { tripId, what: "Foto", status: "confirmed" }), /reply/);
  await assert.rejects(call("get_trip", { tripId: "../other" }), /Unknown trip/);
  const { trip } = await call("get_trip", { tripId });
  assert.deepEqual([trip.schedule, trip.options, trip.requests, trip.startDate], [[], [], [], "2027-05-14"]);
});

test("a flight that lands earlier by local clock is valid", async () => {
  const tripId = await newTrip();
  await call("set_schedule", { tripId, items: [{ start: "2027-05-14T10:00", end: "2027-05-14T09:30", timeZone: "Europe/Belgrade", endTimeZone: "Atlantic/Reykjavik", title: "Let" }] });
});

test("file names keep Serbian letters", async () => {
  const tripId = await newTrip({ title: "Večera uz more" });
  const { file } = await call("create_proposal_page", { tripId, audience: "partner" });
  assert.match(file, /Večera-uz-more\.html$/);
});

test("files go to the open project and stay out of Git", async () => {
  const tripId = await newTrip();
  const { file } = await call("create_proposal_page", { tripId, audience: "planner" });
  assert.ok(file.startsWith(join(project, "trip-plans")), file);
  assert.equal(readFileSync(join(project, "trip-plans", ".gitignore"), "utf8"), "*\n");
});

test("prices parse in both number styles", () => {
  assert.deepEqual(["1.115€", "867€", "$1,115.50", "1 115,50 €", ""].map(parsePrice), [1115, 867, 1115.5, 1115.5, undefined]);
});

test("an unknown search ref is refused", async () => {
  await assert.rejects(call("save_options", { tripId: await newTrip(), found: [{ ref: "nope" }] }), /search again/);
});

test("page escapes HTML", async () => {
  const tripId = await newTrip({ title: "<b>x</b>" });
  const { file } = await call("create_proposal_page", { tripId, audience: "partner" });
  assert.doesNotMatch(readFileSync(file, "utf8"), /<b>/);
});

test("delete removes the trip and its files", async () => {
  const tripId = await newTrip();
  const { file } = await call("create_proposal_page", { tripId, audience: "planner" });
  await call("delete_trip", { tripId });
  assert.equal(existsSync(file), false);
  await assert.rejects(call("get_trip", { tripId }), /Unknown trip/);
});

/** Runs a reader of the envelope page on a link. */
function openEnvelope(link: string, reader = "read") {
  const code = readFileSync("envelope/index.html", "utf8").match(new RegExp(`function ${reader}\\(\\) \\{[\\s\\S]*?\\n\\}`))![0];
  return JSON.parse(runInNewContext(`${code};JSON.stringify(${reader}())`, { location: { hash: new URL(link).hash }, atob, TextDecoder, Uint8Array }));
}

test("an envelope link holds exactly the approved text", async () => {
  const tripId = await newTrip({ destination: "SECRET", language: "sr" });
  const { sendLink, link, warnings } = await call("create_envelope_link", { tripId, to: "partner", headline: "Spakuj se za dva dana 💌", lines: ["Petak. Ostalo prepusti meni.", "Đurđevak & <b>čaj</b>"], message: "Ovo je za tebe:" });
  assert.deepEqual(openEnvelope(link), { lang: "sr", title: "Spakuj se za dva dana 💌", lines: ["Petak. Ostalo prepusti meni.", "Đurđevak & <b>čaj</b>"] });
  assert.deepEqual(warnings, []);
  for (let i = link.indexOf("#") + 1; i < link.length; i++) assert.equal(openEnvelope(link.slice(0, i)), null, `cut at ${i}`);
  const planner = { lang: "sr", message: "Ovo je za tebe:", title: "Spakuj se za dva dana 💌", lines: ["Petak. Ostalo prepusti meni.", "Đurđevak & <b>čaj</b>"] };
  assert.deepEqual(openEnvelope(sendLink, "readSend"), planner);
  for (let i = sendLink.indexOf("#") + 1; i < sendLink.length; i++) assert.equal(openEnvelope(sendLink.slice(0, i), "readSend"), null, `cut at ${i}`);
});

test("separators in the text survive, and a link written by hand opens", async () => {
  const { sendLink } = await call("create_envelope_link", { tripId: await newTrip(), to: "partner", headline: "50% off_you~me (really)", message: "Don't wait!" });
  assert.doesNotMatch(sendLink, /[()'\s]/);
  assert.deepEqual(openEnvelope(sendLink, "readSend"), { lang: "en", message: "Don't wait!", title: "50% off_you~me (really)", lines: [] });
  const example = readFileSync("directory/skills/special-occasion-trip/SKILL.md", "utf8").match(/^https:.*#send~.*$/m)![0];
  assert.deepEqual(openEnvelope(example, "readSend"), { lang: "en", message: "This is for you:", title: "Pack for two days", lines: ["Friday. Leave the rest to me."] });
});

test("an envelope does not reveal the surprise or a card number", async () => {
  const tripId = await newTrip({ destination: "Rome" });
  const send = (extra: object) => call("create_envelope_link", { tripId, to: "partner", headline: "Pack", message: "For you:", ...extra });
  await assert.rejects(send({ message: "Our engagement trip:" }), /reveal/);
  await assert.rejects(send({ to: "trusted", lines: ["4111 1111 1111 1111"] }), /card/);
  await assert.rejects(send({ lines: ["two\nlines"] }), /one line/);
  assert.match((await send({ lines: ["Rome on Friday"] })).warnings[0], /Rome/);
  assert.deepEqual((await send({ to: "trusted", headline: "Rome, 16-18 April 2027", lines: ["Out: 2027-04-16 07:05", "Call +381 64 123 4567"] })).warnings, []);
});
