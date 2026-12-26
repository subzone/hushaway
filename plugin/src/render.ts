import { endOf, startOf, type Option, type ScheduleItem, type Trip } from "./trip.ts";

const words = {
  sr: { planner: "Samo za tebe. Ne prosleđuj ovu stranicu.", book: "Rezerviši", bookTitle: "Šta treba rezervisati", booked: "Rezervisano", ideas: "Ostale opcije", days: "Dan po dan", backup: "Ako vreme ili plan zakaže", requests: "Dogovori sa ljudima", budget: "od budžeta", left: "ostaje", over: "preko budžeta", selected: "izabrano", checked: "Cena proverena", unknown: "Uslovi otkazivanja nisu poznati", change: "Cene mogu da se promene dok ne rezervišeš.", copy: "Kopiraj poruku", copied: "Kopirano", map: "Mapa", soon: "Uskoro još detalja.", open: "Otvori", forYou: "Za tebe", draft: "Nije poslato", requested: "Čeka odgovor", confirmed: "Potvrđeno", declined: "Odbijeno" },
  en: { planner: "For you only. Do not forward this page.", book: "Book", bookTitle: "What to book", booked: "Booked", ideas: "Other options", days: "Day by day", backup: "If the weather or the plan fails", requests: "Arrange with people", budget: "of the budget", left: "left", over: "over budget", selected: "selected", checked: "Price checked", unknown: "Cancellation terms unknown", change: "Prices can change until you book.", copy: "Copy message", copied: "Copied", map: "Map", soon: "More details soon.", open: "Open", forYou: "For you", draft: "Not sent", requested: "Waiting for a reply", confirmed: "Confirmed", declined: "Declined" },
};

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const lines = (s: unknown) => esc(s).replace(/\n/g, "<br>");

/** Search sources answer in English; these are the phrases search.ts stores. */
const SR: [RegExp, string][] = [
  [/Cabin bags for two:/g, "Kabinski koferi za dvoje:"], [/Guest rating/g, "Ocena gostiju"], [/Breakfast included/g, "Doručak uključen"],
  [/Breakfast not included/g, "Bez doručka"], [/Free cancellation/g, "Besplatno otkazivanje"], [/\(check the deadline before paying\)/g, "(proveri rok pre plaćanja)"],
  [/km to City cent(re|er)/g, "km od centra"], [/Pay at the property/g, "Plaćanje u hotelu"], [/Half board/g, "Polupansion"], [/All inclusive/g, "Sve uključeno"],
];

/** Sky colour through the day: the page tells time by light. */
const SKY: [number, number, number, number][] = [
  [0, 24, 32, 88], [5, 52, 58, 126], [6.5, 240, 170, 160], [9, 176, 214, 240], [13, 142, 198, 238],
  [17, 250, 208, 140], [19.5, 238, 128, 128], [20.7, 142, 74, 148], [22, 44, 44, 112], [24, 24, 32, 88],
];
function sky(local: string): { bg: string; ink: string } {
  const hour = Number(local.slice(11, 13)) + Number(local.slice(14, 16)) / 60;
  const i = Math.max(1, SKY.findIndex((s) => s[0] >= hour));
  const [a, b] = [SKY[i - 1], SKY[i]];
  const t = (hour - a[0]) / (b[0] - a[0]);
  const rgb = [1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * t));
  const lum = rgb.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, k) => s + v * [0.2126, 0.7152, 0.0722][k], 0);
  return { bg: `rgb(${rgb.join(",")})`, ink: lum > 0.19 ? "#141a45" : "#fff" };
}

const CSS = `
:root{color-scheme:light dark;--paper:#fff;--wash:#eef2fb;--ink:#141a45;--soft:#545b86;--line:#d3daee;--rose:#b81f5b;--on-rose:#fff;--display:Optima,Candara,"Gill Sans Nova","Noto Sans",sans-serif;--text:"Avenir Next",Avenir,"Segoe UI","Noto Sans",sans-serif}
@media(prefers-color-scheme:dark){:root{--paper:#12173a;--wash:#1b2150;--ink:#eef1ff;--soft:#aeb6e0;--line:#343c78;--rose:#ff8fb4;--on-rose:#2b0716}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.55 var(--text)}
h1,h2,h3,p,ul,ol{margin:0;padding:0}ul,ol{list-style:none}h1,h2,h3{font-family:var(--display);text-wrap:balance}img{display:block;object-fit:cover}
a,button,summary,label{-webkit-tap-highlight-color:transparent}:focus-visible{outline:3px solid var(--rose);outline-offset:3px}
.wrap{max-width:1040px;margin:auto;padding:0 24px}.soft{color:var(--soft)}.small{font-size:.88rem}
.btn{display:inline-block;border:0;border-radius:999px;background:var(--rose);color:var(--on-rose);font:600 1rem/1 var(--text);padding:13px 22px;text-decoration:none;cursor:pointer}.btn.quiet{background:var(--wash);color:var(--ink)}
@media print{.btn,.check,.privacy{display:none!important}}
`;

const PLANNER_CSS = `
.hero{position:relative;height:min(62vh,560px);background:linear-gradient(#34407e,#8e4a94 45%,#ee8080 75%,#fad08c)}.hero img{width:100%;height:100%}
.head{position:relative;margin-top:-92px;background:var(--paper);border-radius:28px 28px 0 0;padding:36px 40px 0;display:grid;grid-template-columns:1fr minmax(220px,300px);gap:28px;align-items:end}
h1{font-size:clamp(2.4rem,6.4vw,4.4rem);line-height:1;font-weight:500;letter-spacing:-.02em}.head p{margin-top:12px}.privacy{color:var(--rose);font-weight:600}
.bar{height:12px;border-radius:9px;background:var(--wash);overflow:hidden;margin:10px 0 8px}.bar i{display:block;height:100%;background:var(--rose)}.sum{font:500 1.9rem/1 var(--display);font-variant-numeric:tabular-nums}
section{margin-top:72px}h2{font-size:clamp(1.6rem,3.4vw,2.2rem);font-weight:500;margin-bottom:22px}h3{font-size:1.25rem;font-weight:600;line-height:1.25}
.moment{margin-top:48px;border-radius:28px;padding:44px 40px;display:grid;grid-template-columns:auto 1fr;gap:16px 44px;align-items:center}
.moment time{font:500 clamp(4rem,13vw,8rem)/.85 var(--display);letter-spacing:-.04em;font-variant-numeric:tabular-nums}.moment .what{font:500 1.35rem/1.35 var(--display);max-width:36ch}.moment .where{margin-top:10px}
.backup{grid-column:1/-1;margin-top:12px;padding-top:18px;border-top:1px solid currentColor}
.stay{display:grid;grid-template-columns:240px 1fr auto;gap:28px;align-items:center;padding:22px 0;border-top:1px solid var(--line)}.stay:first-child{border-top:0;padding-top:0}
.stay.plain{grid-template-columns:1fr auto}.stay img{width:240px;height:168px;border-radius:18px}.stay p{margin-top:6px}.price{font:500 1.8rem/1 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}.act{display:grid;justify-items:end;gap:14px}
.check{display:flex;gap:9px;align-items:center;cursor:pointer;min-height:28px}.check input{width:20px;height:20px;accent-color:var(--rose)}.stay:has(input:checked){opacity:.62}
details{margin-top:20px}summary{cursor:pointer;font-weight:600;padding:8px 0}
.days{display:grid;gap:44px}.day h3{font-size:1.35rem;margin-bottom:14px}.day li{display:grid;grid-template-columns:104px 1fr;gap:22px}
.day li>time{display:block;padding:16px 0;text-align:center;font:600 1.05rem/1.5 var(--text);font-variant-numeric:tabular-nums}.day li:first-child>time{border-radius:18px 18px 0 0}.day li:last-child>time{border-radius:0 0 18px 18px}.day li:only-child>time{border-radius:18px}
.day li>div{padding:16px 0 18px}.day strong{font-weight:600}.day li.key strong{color:var(--rose);font-size:1.15rem}.day a{color:inherit}
.req li{padding:20px 0;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr auto;gap:8px 24px;align-items:start}.req li:first-child{border-top:0;padding-top:0}.state{font-weight:600}.state.confirmed{color:#197a4b}.state.declined{color:var(--rose)}
@media(prefers-color-scheme:dark){.state.confirmed{color:#7fdcab}}.req blockquote{grid-column:1/-1;margin:6px 0 0;padding:18px 20px;background:var(--wash);border-radius:14px;max-width:70ch}.req .btn{margin-top:14px;background:var(--paper)}
footer{margin:72px 0 56px}
@media(max-width:720px){.wrap{padding:0 18px}.head{grid-template-columns:1fr;padding:28px 22px 0;margin:-56px -18px 0}.hero{height:44vh}section{margin-top:56px}.moment{grid-template-columns:1fr;padding:32px 24px}.stay,.stay.plain{grid-template-columns:1fr;gap:14px}.stay img{width:100%;height:200px}.act{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between}.day li{grid-template-columns:76px 1fr;gap:16px}.req li{grid-template-columns:1fr}}
`;

const PARTNER_CSS = `
body{min-height:100vh;display:grid;place-items:center;padding:32px 20px;background:linear-gradient(#34407e,#8e4a94 48%,#ee8080 80%,#fad08c) fixed;color:#141a45}
main{width:min(100%,520px);text-align:center}
.envelope{position:relative;display:block;width:100%;aspect-ratio:3/2;border:0;padding:0;background:#eef2fb;border-radius:3px 3px 14px 14px;cursor:pointer;color:#141a45;font:inherit;perspective:900px}
.envelope .pocket{position:absolute;inset:0;border-radius:3px 3px 14px 14px;background:linear-gradient(to top right,#dfe5f5 50%,transparent 50.3%) left/50% 100% no-repeat,linear-gradient(to top left,#dfe5f5 50%,transparent 50.3%) right/50% 100% no-repeat}
.envelope .flap{position:absolute;inset:0 0 auto;height:58%;background:#fff;clip-path:polygon(0 0,100% 0,50% 100%);transform-origin:top;transition:transform .7s ease}
.envelope .seal{position:absolute;left:50%;top:56%;translate:-50% -50%;width:84px;height:84px;border-radius:50%;background:#b81f5b;color:#fff;display:grid;place-items:center;font:600 1rem var(--text);transition:opacity .25s}
.envelope .to{position:absolute;inset:auto 0 9%;font:500 1.5rem var(--display)}
.envelope[aria-expanded=true] .flap{transform:rotateX(180deg)}.envelope[aria-expanded=true] .seal{opacity:0}
.letter{background:#fff;border-radius:14px;padding:44px 34px;margin-top:-34%;position:relative;text-align:center}.letter[hidden]{display:none}.letter:not([hidden]){animation:rise .7s .25s ease both}
@keyframes rise{from{transform:translateY(60px);opacity:0}}
h1{font-size:clamp(2.2rem,9vw,3.2rem);line-height:1.05;font-weight:500;letter-spacing:-.02em}.letter li,.letter p{margin-top:22px;font:500 1.25rem/1.4 var(--display)}.letter time,.letter .dates{display:block;font:400 .95rem var(--text);color:#545b86}
@media(prefers-reduced-motion:reduce){.envelope .flap{transition:none}.letter:not([hidden]){animation:none}}@media print{.envelope{display:none}.letter[hidden]{display:block}.letter{margin:0}}
`;

function shell(trip: Trip, css: string, body: string, js: string) {
  return `<!DOCTYPE html>
<html lang="${trip.language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer">
<title>${esc(trip.title)}</title><style>${CSS}${css}</style></head><body>${body}<script>${js}</script></body></html>`;
}

/** images: remote address to data URI, so the page also works offline and contacts nobody when opened. */
export function renderPage(trip: Trip, audience: "planner" | "partner", partnerSeesDates = false, images: Record<string, string> = {}): string {
  const w = words[trip.language];
  const locale = trip.language === "sr" ? "sr-Latn-RS" : "en-GB";
  const fmt = (d: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...o, timeZone: "UTC" }).format(new Date(`${d.slice(0, 10)}T00:00:00Z`));
  const long = (d: string) => fmt(d, { day: "numeric", month: "long", year: "numeric" });
  const dayName = (d: string) => { const s = fmt(d, { weekday: "long", day: "numeric", month: "long" }); return s[0].toUpperCase() + s.slice(1); };
  const cash = (n: number, c: string) => new Intl.NumberFormat(locale, { style: "currency", currency: c, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
  const readable = (s: string) => {
    const text = s.replace(/(\d{4}-\d{2}-\d{2})(?:T(\d{2}:\d{2}))?/g, (_, d, t) => fmt(d, { day: "numeric", month: "short" }) + (t ? ` ${t}` : "")).replace(/ > /g, " – ");
    return trip.language === "sr" ? SR.reduce((x, [from, to]) => x.replace(from, to), text) : text;
  };
  const schedule = [...trip.schedule].sort((a, b) => +startOf(a) - +startOf(b));
  const picked = trip.options.filter((o) => o.selected);
  const dates = trip.startDate && trip.endDate ? `${long(trip.startDate)} – ${long(trip.endDate)}` : "";

  if (audience === "partner") {
    // Allowlist: only the title and text the planner wrote for the partner. No photos, they show the destination.
    const notes = [
      ...picked.filter((o) => o.partnerText).map((o) => `<li>${lines(o.partnerText)}</li>`),
      ...schedule.filter((s) => s.partnerText).map((s) => `<li>${partnerSeesDates ? `<time>${esc(dayName(s.start))}, ${s.start.slice(11)}</time>` : ""}${lines(s.partnerText)}</li>`),
    ];
    return shell(trip, PARTNER_CSS, `<main><button class="envelope" type="button" aria-expanded="false" aria-controls="letter"><span class="pocket"></span><span class="flap"></span><span class="seal">${w.open}</span><span class="to">${w.forYou}</span></button>
<div class="letter" id="letter" hidden><h1>${esc(trip.title)}</h1>${partnerSeesDates && dates ? `<p class="dates">${esc(dates)}</p>` : ""}${notes.length ? `<ul>${notes.join("")}</ul>` : `<p>${w.soon}</p>`}</div></main>`,
    `const b=document.querySelector(".envelope"),l=document.getElementById("letter");b.onclick=()=>{l.hidden=!l.hidden;b.setAttribute("aria-expanded",String(!l.hidden))}`);
  }

  const img = (o?: Option) => (o?.image && images[o.image]) || undefined;
  const hero = img(picked.find((o) => o.kind === "flight" && img(o))) ?? img(picked.find((o) => img(o)));
  const total = picked.filter((o) => o.price !== undefined && (o.currency ?? trip.currency) === trip.currency).reduce((s, o) => s + o.price!, 0);
  const budget = trip.budget ? `<div><div class="sum">${esc(cash(total, trip.currency))}</div><div class="bar"><i style="width:${Math.min(100, Math.round((total / trip.budget) * 100))}%"></i></div><p class="small soft" style="margin:0">${w.budget} ${esc(cash(trip.budget, trip.currency))}, ${total <= trip.budget ? `${w.left} ${esc(cash(trip.budget - total, trip.currency))}` : `${esc(cash(total - trip.budget, trip.currency))} ${w.over}`}</p></div>`
    : total ? `<div><div class="sum">${esc(cash(total, trip.currency))}</div><p class="small soft">${w.selected}</p></div>` : "";

  const m = trip.moment;
  const light = m && sky(m.start);
  const moment = m ? `<div class="moment" style="background:${light!.bg};color:${light!.ink}"><time>${m.start.slice(11)}</time><div><p class="what">${lines(m.description)}</p><p class="where">${esc(dayName(m.start))}<br>${esc(m.place)}</p>${m.notes ? `<p class="where small">${lines(m.notes)}</p>` : ""}</div>${m.backupPlace || m.backupStart ? `<div class="backup"><strong>${w.backup}</strong><p>${esc([m.backupStart && `${dayName(m.backupStart)}, ${m.backupStart.slice(11)}`, m.backupPlace].filter(Boolean).join(". "))}</p></div>` : ""}</div>` : "";

  const row = (o: Option) => `<li class="stay${img(o) && img(o) !== hero ? "" : " plain"}">${img(o) && img(o) !== hero ? `<img src="${img(o)}" alt="">` : ""}<div><h3>${esc(o.name)}</h3>${o.details ? `<p>${lines(readable(o.details))}</p>` : ""}${o.kind === "hotel" ? `<p>${esc(o.cancellation ? readable(o.cancellation) : w.unknown)}</p>` : ""}<p class="small soft">${esc(o.source)}${o.price === undefined ? "" : `. ${w.checked} ${esc(new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(o.checkedAt)))}`}</p></div>
<div class="act">${o.price === undefined ? "" : `<span class="price">${esc(cash(o.price, o.currency ?? trip.currency))}</span>`}${o.url ? `<a class="btn${o.selected ? "" : " quiet"}" href="${esc(o.url)}" target="_blank" rel="noopener noreferrer">${w.book}</a>` : ""}${o.selected && o.kind !== "place" ? `<label class="check"><input type="checkbox" data-id="${esc(o.id)}">${w.booked}</label>` : ""}</div></li>`;
  const others = trip.options.filter((o) => !o.selected);
  const booking = trip.options.length ? `<section><h2>${w.bookTitle}</h2><ul>${picked.map(row).join("")}</ul><p class="small soft">${w.change}</p>${others.length ? `<details><summary>${w.ideas} (${others.length})</summary><ul>${others.map(row).join("")}</ul></details>` : ""}</section>` : "";

  const byDay = new Map<string, ScheduleItem[]>();
  for (const s of schedule) byDay.set(s.start.slice(0, 10), [...(byDay.get(s.start.slice(0, 10)) ?? []), s]);
  const item = (s: ScheduleItem) => {
    const c = sky(s.start);
    const key = m && s.start <= m.start && s.end > m.start;
    return `<li${key ? ` class="key"` : ""}><time style="background:${c.bg};color:${c.ink}">${s.start.slice(11)}</time><div><strong>${esc(s.title)}</strong>${s.place ? `<br><a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(s.place)}" target="_blank" rel="noopener noreferrer" title="${w.map}">${esc(s.place)}</a>` : ""}${s.notes ? `<p class="small soft">${lines(s.notes)}</p>` : ""}</div></li>`;
  };
  const days = byDay.size ? `<section><h2>${w.days}</h2><div class="days">${[...byDay].map(([d, items]) => `<div class="day"><h3>${esc(dayName(d))}</h3><ol>${items.map(item).join("")}</ol></div>`).join("")}</div></section>` : "";
  const requests = trip.requests.length ? `<section><h2>${w.requests}</h2><ul class="req">${trip.requests.map((r) => `<li><div><h3>${esc(r.what)}</h3>${r.supplier ? `<p class="soft">${esc(r.supplier)}</p>` : ""}</div><span class="state ${r.status}">${w[r.status]}</span>${r.message && r.status === "draft" ? `<blockquote><p>${lines(r.message)}</p><button class="btn quiet" type="button" data-copy="${esc(r.message)}">${w.copy}</button></blockquote>` : ""}</li>`).join("")}</ul></section>` : "";

  return shell(trip, PLANNER_CSS, `<div class="hero">${hero ? `<img src="${hero}" alt="">` : ""}</div><main class="wrap"><header class="head"><div><h1>${esc(trip.title)}</h1>${dates ? `<p>${esc(dates)}</p>` : ""}<p class="privacy small">${w.planner}</p></div>${budget}</header>${moment}${booking}${days}${requests}<footer></footer></main>`,
    `const K="trip-${trip.id}-";for(const c of document.querySelectorAll("[data-id]")){try{c.checked=localStorage[K+c.dataset.id]==="1";c.onchange=()=>localStorage[K+c.dataset.id]=c.checked?"1":"0"}catch{}}for(const b of document.querySelectorAll("[data-copy]"))b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent="${w.copied}"}catch{getSelection().selectAllChildren(b.previousElementSibling)}}`);
}

const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/[,;]/g, "\\$&");
const icsTime = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");

/** RFC 5545 lines hold at most 75 bytes. */
function fold(line: string): string {
  let out = "", size = 0;
  for (const ch of line) {
    const n = Buffer.byteLength(ch);
    if (size + n > 74) { out += "\r\n "; size = 1; }
    out += ch;
    size += n;
  }
  return out;
}

export function renderCalendar(trip: Trip, audience: "planner" | "partner", now = new Date()): string {
  // In a surprise, even the planner's calendar stays neutral: phones show it on shared screens.
  const neutral = trip.surprise || audience === "partner";
  const out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Hushaway//EN", "CALSCALE:GREGORIAN"];
  trip.schedule.forEach((s, i) => {
    if (audience === "partner" && !s.partnerText) return;
    out.push("BEGIN:VEVENT", `UID:${trip.id}-${i}@hushaway`, `DTSTAMP:${icsTime(now)}`, `DTSTART:${icsTime(startOf(s))}`, `DTEND:${icsTime(endOf(s))}`,
      `SUMMARY:${icsText(neutral ? s.partnerText ?? trip.title : s.title)}`);
    if (!neutral && s.place) out.push(`LOCATION:${icsText(s.place)}`);
    if (!neutral && s.notes) out.push(`DESCRIPTION:${icsText(s.notes)}`);
    out.push("END:VEVENT");
  });
  return [...out, "END:VCALENDAR", ""].map(fold).join("\r\n");
}
