import { revealing, type Trip } from "./trip.ts";

/** A static page (envelope/index.html). The text is after "#", which browsers do not send to the server. */
export const ENVELOPE_PAGE = "https://subzone.github.io/hushaway/";

export type Envelope = { to: "partner" | "trusted"; headline: string; lines: string[]; message: string };

const words = {
  en: { title: "Send the envelope", how: "Pick the person in the app and press send there.", partner: "For your partner", trusted: "For someone you trust", headline: "Headline", lines: "Text inside, one item per line", message: "Message with the link", copy: "Copy link", more: "Other apps", copied: "Link copied.", blocked: "The browser blocked copying. Copy the link here:", long: "This link is too long for Viber's share button, so it is copied. Paste it into the chat.", note: "Anyone with the link can read the envelope, and a sent link cannot be taken back. Leave out booking codes, document numbers and payment details.", preview: "What they will see", open: "Open in a new tab", subject: "An envelope for you" },
  sr: { title: "Pošalji kovertu", how: "Izaberi osobu u aplikaciji i tamo pošalji poruku.", partner: "Za partnera", trusted: "Za osobu od poverenja", headline: "Naslov", lines: "Tekst unutra, svaka stavka u svom redu", message: "Poruka uz link", copy: "Kopiraj link", more: "Druge aplikacije", copied: "Link je kopiran.", blocked: "Pregledač nije dozvolio kopiranje. Link je ovde:", long: "Link je predugačak za Viber dugme, pa je kopiran. Nalepi ga u razgovor.", note: "Ko ima link može da pročita kovertu, a poslat link ne može da se povuče. Izostavi kodove rezervacije, brojeve dokumenata i podatke o plaćanju.", preview: "Šta će videti", open: "Otvori u novom tabu", subject: "Koverta za tebe" },
};

/** Also copied into the page below, so it may use only what browsers have. */
export function envelopeCode(lang: string, headline: string, lines: string[]): string {
  // The line count and the closing "." let the envelope page notice a link that was cut short.
  const all = [headline, ...lines];
  const bytes = new TextEncoder().encode([lang + all.length, ...all, "."].join("\n"));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const envelopeLink = (trip: Trip, e: Envelope) => `${ENVELOPE_PAGE}#${envelopeCode(trip.language, e.headline, e.lines)}`;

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

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const CSS = `
:root{--wash:#eef2fb;--ink:#141a45;--soft:#545b86;--line:#c3cce6;--rose:#b81f5b;--display:Optima,Candara,"Noto Sans",sans-serif;--text:"Avenir Next",Avenir,"Segoe UI","Noto Sans",sans-serif}:root[lang=sr]{--display:var(--text)}
*{box-sizing:border-box}body{margin:0;background:#fff;color:var(--ink);font:400 17px/1.5 var(--text)}:focus-visible{outline:3px solid var(--rose);outline-offset:3px}
main{max-width:1000px;margin:auto;padding:36px 24px 60px;display:grid;grid-template-columns:minmax(0,1fr) 375px;gap:56px}
h1{font:500 2.4rem/1.1 var(--display);margin:0 0 8px}h2{font:500 1.3rem var(--display);margin:0 0 10px}p{margin:0}.soft{color:var(--soft)}.who{font-weight:600;margin-top:20px}a{color:inherit}
.field{display:block;font-weight:600;margin-top:18px}.field input,.field textarea{display:block;width:100%;margin-top:6px;padding:11px 12px;border:1px solid var(--line);border-radius:8px;font:400 1rem/1.45 var(--text);color:var(--ink);background:#fff}
.go{display:flex;flex-wrap:wrap;gap:10px;margin:28px 0 12px}.go a,.go button{border:0;border-radius:999px;background:var(--wash);color:var(--ink);font:600 1rem/1 var(--text);padding:14px 20px;text-decoration:none;cursor:pointer}.go .main{background:var(--rose);color:#fff}.go [hidden]{display:none}
#status{min-height:1.5em;overflow-wrap:anywhere}iframe{display:block;width:100%;height:620px;border:0;border-radius:18px;margin-bottom:12px}
@media(max-width:820px){main{grid-template-columns:minmax(0,1fr);gap:32px}}
`;

/** Runs in the browser. Viber keeps only the first 200 characters of a shared text, which would cut the link. */
const JS = `
const $ = (id) => document.getElementById(id), q = encodeURIComponent;
let link = "", timer;
function update() {
  const msg = $("message").value.trim(), lines = $("lines").value.split("\\n").map((s) => s.trim()).filter(Boolean);
  link = D.page + "#" + envelopeCode(D.lang, $("headline").value.trim(), lines);
  const text = (msg + " " + link).trim(), fits = [text, link].find((t) => t.length <= 200);
  $("whatsapp").href = "https://wa.me/?text=" + q(text);
  $("email").href = "mailto:?subject=" + q(D.w.subject) + "&body=" + q(text);
  $("viber").href = "viber://forward?text=" + q(fits || msg);
  $("viber").dataset.copy = fits ? "" : "1";
  $("open").href = link;
  $("status").textContent = "";
  clearTimeout(timer);
  timer = setTimeout(() => $("view").contentWindow.location.replace(link), 300);
}
async function copy(done) {
  try { await navigator.clipboard.writeText(link); $("status").textContent = done; }
  catch { $("status").textContent = D.w.blocked + " " + link; }
}
for (const id of ["headline", "lines", "message"]) $(id).oninput = update;
$("copy").onclick = () => copy(D.w.copied);
$("viber").onclick = () => { if ($("viber").dataset.copy) copy(D.w.long); };
if (navigator.share) {
  $("more").hidden = false;
  $("more").onclick = () => navigator.share({ text: $("message").value.trim(), url: link }).catch(() => {});
}
update();
`;

/** The planner's page with the send buttons. Nothing is sent until the planner presses send in the app. */
export function renderSendPage(trip: Trip, e: Envelope): string {
  const w = words[trip.language];
  const data = JSON.stringify({ page: ENVELOPE_PAGE, lang: trip.language, w }).replace(/</g, "\\u003c");
  return `<!DOCTYPE html>
<html lang="${trip.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<title>${w.title}</title><style>${CSS}</style></head><body><main><div>
<h1>${w.title}</h1><p class="soft">${w.how}</p><p class="who">${w[e.to]}</p>
<label class="field">${w.headline}<input id="headline" maxlength="80" value="${esc(e.headline)}"></label>
<label class="field">${w.lines}<textarea id="lines" rows="4" maxlength="800">
${esc(e.lines.join("\n"))}</textarea></label>
<label class="field">${w.message}<input id="message" maxlength="140" value="${esc(e.message)}"></label>
<div class="go"><a class="main" id="whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a><a class="main" id="viber">Viber</a><a class="main" id="email">Email</a><button id="copy" type="button">${w.copy}</button><button id="more" type="button" hidden>${w.more}</button></div>
<p id="status" class="soft" role="status"></p><p class="soft">${w.note}</p>
</div><div><h2>${w.preview}</h2><iframe id="view" title="${w.preview}"></iframe><a id="open" target="_blank" rel="noopener noreferrer">${w.open}</a></div></main>
<script>const D=${data};${envelopeCode.toString()}${JS}</script></body></html>`;
}
