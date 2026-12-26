import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Trip } from "./trip.ts";

const root = process.env.HUSHAWAY_DATA || join(homedir(), ".hushaway");
const tripsDir = join(root, "trips");

function checkId(id: string) {
  if (!/^[a-f0-9]{12}$/.test(id)) throw new Error("Unknown trip. Use list_trips to find its id.");
}

function write(path: string, text: string) {
  const temp = `${path}.tmp`;
  writeFileSync(temp, text, { mode: 0o600 });
  renameSync(temp, path);
}

export function saveTrip(trip: Trip) {
  checkId(trip.id);
  mkdirSync(tripsDir, { recursive: true, mode: 0o700 });
  write(join(tripsDir, `${trip.id}.json`), JSON.stringify(trip, null, 2));
}

export function loadTrip(id: string): Trip {
  checkId(id);
  try {
    return JSON.parse(readFileSync(join(tripsDir, `${id}.json`), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") throw new Error("Unknown trip. Use list_trips to find its id.");
    throw e;
  }
}

export function listTrips(): Trip[] {
  mkdirSync(tripsDir, { recursive: true, mode: 0o700 });
  return readdirSync(tripsDir).filter((f) => /^[a-f0-9]{12}\.json$/.test(f)).map((f) => loadTrip(f.slice(0, 12)));
}

/** Planner and partner files go to separate folders so the wrong one is not sent by accident. */
export function saveExport(trip: Trip, audience: "planner" | "partner", extension: string, text: string, projectFolder?: string): string {
  const slug = trip.title.normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "") || "trip";
  if (!trip.exportFolder || !existsSync(trip.exportFolder)) {
    const parent = projectFolder ? join(projectFolder, "trip-plans") : join(root, "exports");
    mkdirSync(parent, { recursive: true, mode: 0o700 });
    // Trip plans are private, so keep them out of a surrounding Git repository.
    if (projectFolder) writeFileSync(join(parent, ".gitignore"), "*\n");
    trip.exportFolder = join(parent, `${slug}-${trip.id.slice(0, 4)}`);
    saveTrip(trip);
  }
  const dir = join(trip.exportFolder, audience);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const path = join(dir, `${slug}.${extension}`);
  write(path, text);
  return path;
}

export function deleteTrip(id: string) {
  const { exportFolder } = loadTrip(id);
  rmSync(join(tripsDir, `${id}.json`));
  // Only the two folders written above; anything else the user put there stays.
  for (const dir of [exportFolder, join(root, "exports", id)]) {
    if (!dir) continue;
    for (const audience of ["planner", "partner"]) rmSync(join(dir, audience), { recursive: true, force: true });
    if (existsSync(dir) && readdirSync(dir).length === 0) rmdirSync(dir);
  }
}
