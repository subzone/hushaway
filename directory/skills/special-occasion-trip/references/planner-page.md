# Planner page

Fill in the template below. Keep the style block and the class names exactly as they are, and change only the text in capitals.

- Write everything in the user's language and set `lang`. Use local dates and times.
- Escape `&`, `<`, `>`, and quotes in all text and links.
- The page tells time by light. Give each `time` in the schedule, and the moment panel, the background for its hour. "dark" means text `#141a45`, "white" means `#fff`.
- Repeat list items as needed. Remove a section that has no content.
- Use only `https://` booking links that came from a search or from the user.
- Load nothing from other sites: no photos, fonts, or code.
- Show when each price was checked. If the total is over budget, say by how much and set the bar to 100%.
- Add `class="key"` to the schedule item of the big moment.

Colors by hour (00 to 05: #182058 white):

- 06 #b18595 dark
- 07 #e3b3b0 dark
- 08 #cac4d0 dark
- 09 #b0d6f0 dark
- 10 #a8d2f0 dark
- 11 #9fceef dark
- 12 #96caee dark
- 13 #8ec6ee dark
- 14 #a9c8d6 dark
- 15 #c4cbbd dark
- 16 #dfcea4 dark
- 17 #fad08c dark
- 18 #f5b087 dark
- 19 #f09082 dark
- 20 #c66988 dark
- 21 #77438c white
- 22 #2c2c70 white
- 23 #222664 white

```html
<!DOCTYPE html>
<html lang="LANGUAGE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>TITLE</title>
<style>
:root{color-scheme:light dark;--paper:#fff;--wash:#eef2fb;--ink:#141a45;--soft:#545b86;--line:#d3daee;--rose:#b81f5b;--on-rose:#fff;--display:Optima,Candara,"Gill Sans Nova","Noto Sans",sans-serif;--text:"Avenir Next",Avenir,"Segoe UI","Noto Sans",sans-serif}
@media(prefers-color-scheme:dark){:root{--paper:#12173a;--wash:#1b2150;--ink:#eef1ff;--soft:#aeb6e0;--line:#343c78;--rose:#ff8fb4;--on-rose:#2b0716}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.55 var(--text)}
h1,h2,h3,p,ul,ol{margin:0;padding:0}ul,ol{list-style:none}h1,h2,h3{font-family:var(--display);text-wrap:balance}
a,button,summary,label{-webkit-tap-highlight-color:transparent}:focus-visible{outline:3px solid var(--rose);outline-offset:3px}
.wrap{max-width:1040px;margin:auto;padding:0 24px}.soft{color:var(--soft)}.small{font-size:.88rem}
.btn{display:inline-block;border:0;border-radius:999px;background:var(--rose);color:var(--on-rose);font:600 1rem/1 var(--text);padding:13px 22px;text-decoration:none;cursor:pointer}.btn.quiet{background:var(--wash);color:var(--ink)}
@media print{.btn,.privacy{display:none!important}}
.hero{position:relative;height:min(34vh,300px);background:linear-gradient(#34407e,#8e4a94 45%,#ee8080 75%,#fad08c)}
.head{position:relative;margin-top:-92px;background:var(--paper);border-radius:28px 28px 0 0;padding:36px 40px 0;display:grid;grid-template-columns:1fr minmax(220px,300px);gap:28px;align-items:end}
h1{font-size:clamp(2.4rem,6.4vw,4.4rem);line-height:1;font-weight:500;letter-spacing:-.02em}.head p{margin-top:12px}.privacy{color:var(--rose);font-weight:600}
.bar{height:12px;border-radius:9px;background:var(--wash);overflow:hidden;margin:10px 0 8px}.bar i{display:block;height:100%;background:var(--rose)}.sum{font:500 1.9rem/1 var(--display);font-variant-numeric:tabular-nums}
section{margin-top:72px}h2{font-size:clamp(1.6rem,3.4vw,2.2rem);font-weight:500;margin-bottom:22px}h3{font-size:1.25rem;font-weight:600;line-height:1.25}
.moment{margin-top:48px;border-radius:28px;padding:44px 40px;display:grid;grid-template-columns:auto 1fr;gap:16px 44px;align-items:center}
.moment time{font:500 clamp(4rem,13vw,8rem)/.85 var(--display);letter-spacing:-.04em;font-variant-numeric:tabular-nums}.moment .what{font:500 1.35rem/1.35 var(--display);max-width:36ch}.moment .where{margin-top:10px}
.backup{grid-column:1/-1;margin-top:12px;padding-top:18px;border-top:1px solid currentColor}
.stay{display:grid;grid-template-columns:1fr auto;gap:28px;align-items:center;padding:22px 0;border-top:1px solid var(--line)}.stay:first-child{border-top:0;padding-top:0}
.stay p{margin-top:6px}.price{font:500 1.8rem/1 var(--display);font-variant-numeric:tabular-nums;white-space:nowrap}.act{display:grid;justify-items:end;gap:14px}
details{margin-top:20px}summary{cursor:pointer;font-weight:600;padding:8px 0}
.days{display:grid;gap:44px}.day h3{font-size:1.35rem;margin-bottom:14px}.day li{display:grid;grid-template-columns:104px 1fr;gap:22px}
.day li>time{display:block;padding:16px 0;text-align:center;font:600 1.05rem/1.5 var(--text);font-variant-numeric:tabular-nums}.day li:first-child>time{border-radius:18px 18px 0 0}.day li:last-child>time{border-radius:0 0 18px 18px}.day li:only-child>time{border-radius:18px}
.day li>div{padding:16px 0 18px}.day strong{font-weight:600}.day li.key strong{color:var(--rose);font-size:1.15rem}.day a{color:inherit}
.req li{padding:20px 0;border-top:1px solid var(--line);display:grid;grid-template-columns:1fr auto;gap:8px 24px;align-items:start}.req li:first-child{border-top:0;padding-top:0}.state{font-weight:600}.state.confirmed{color:#197a4b}.state.declined{color:var(--rose)}
@media(prefers-color-scheme:dark){.state.confirmed{color:#7fdcab}}.req blockquote{grid-column:1/-1;margin:6px 0 0;padding:18px 20px;background:var(--wash);border-radius:14px;max-width:70ch}.req .btn{margin-top:14px;background:var(--paper)}
footer{margin:72px 0 56px}
@media(max-width:720px){.wrap{padding:0 18px}.head{grid-template-columns:1fr;padding:28px 22px 0;margin:-56px -18px 0}.hero{height:30vh}section{margin-top:56px}.moment{grid-template-columns:1fr;padding:32px 24px}.stay{grid-template-columns:1fr;gap:14px}.act{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between}.day li{grid-template-columns:76px 1fr;gap:16px}.req li{grid-template-columns:1fr}}
</style></head>
<body>
<div class="hero"></div>
<main class="wrap">
<header class="head">
<div><h1>TITLE</h1><p>DATES</p><p class="privacy small">FOR YOU ONLY. DO NOT FORWARD THIS PAGE.</p></div>
<div><div class="sum">TOTAL</div><div class="bar"><i style="width:PERCENT%"></i></div><p class="small soft" style="margin:0">OF THE BUDGET AMOUNT, WHAT IS LEFT</p></div>
</header>
<div class="moment" style="background:HOUR_COLOR;color:TEXT_COLOR">
<time>19:45</time>
<div><p class="what">WHAT HAPPENS</p><p class="where">DAY<br>PLACE</p></div>
<div class="backup"><strong>IF THE WEATHER OR THE PLAN FAILS</strong><p>BACKUP TIME AND PLACE</p></div>
</div>
<section><h2>WHAT TO BOOK</h2><ul>
<li class="stay"><div><h3>FLIGHT OR HOTEL</h3><p>TIMES, BAGS, RATING, BREAKFAST</p><p>CANCELLATION TERMS</p><p class="small soft">SOURCE. PRICE CHECKED DATE AND TIME</p></div>
<div class="act"><span class="price">PRICE</span><a class="btn" href="BOOKING_LINK" target="_blank" rel="noopener noreferrer">BOOK</a></div></li>
</ul><p class="small soft">PRICES CAN CHANGE UNTIL YOU BOOK.</p></section>
<section><h2>DAY BY DAY</h2><div class="days">
<div class="day"><h3>DAY</h3><ol>
<li><time style="background:HOUR_COLOR;color:TEXT_COLOR">10:00</time><div><strong>WHAT</strong><br>PLACE<p class="small soft">NOTE</p></div></li>
</ol></div>
</div></section>
<section><h2>ARRANGE WITH PEOPLE</h2><ul class="req">
<li><div><h3>WHAT</h3><p class="soft">WHO</p></div><span class="state">NOT SENT</span><blockquote><p>MESSAGE</p><button class="btn quiet" type="button" data-copy>COPY MESSAGE</button></blockquote></li>
</ul></section>
<footer></footer>
</main>
<script>
for (const b of document.querySelectorAll("[data-copy]")) b.onclick = async () => {
  const p = b.previousElementSibling;
  try { await navigator.clipboard.writeText(p.innerText); b.textContent = "COPIED"; } catch { getSelection().selectAllChildren(p); }
};
</script>
</body></html>
```
