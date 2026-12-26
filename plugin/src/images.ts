const HOSTS = new Set(["imgcy.trivago.com", "images.kiwi.com"]);
const MAX_BYTES = 600_000;

/** Downloads photos from the two search sources as data URIs. A missing photo never blocks the page. */
export async function fetchImages(urls: string[]): Promise<Record<string, string>> {
  const wanted = [...new Set(urls)].filter((u) => URL.canParse(u) && new URL(u).protocol === "https:" && HOSTS.has(new URL(u).hostname)).slice(0, 12);
  const entries = await Promise.all(wanted.map(async (url) => {
    try {
      const r = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(8000) });
      const type = r.headers.get("content-type")?.split(";")[0] ?? "";
      if (!r.ok || !/^image\/(jpeg|png|webp|avif)$/.test(type)) return [];
      const bytes = Buffer.from(await r.arrayBuffer());
      return bytes.length > MAX_BYTES ? [] : [[url, `data:${type};base64,${bytes.toString("base64")}`]];
    } catch {
      return [];
    }
  }));
  return Object.fromEntries(entries.flat());
}
