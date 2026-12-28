# Partner page

A sealed envelope that opens on a click. The planner sends it to the partner, so a mistake here spoils the surprise.

1. Show the user the exact title and texts the page will contain, and wait for a yes.
2. Create a new, separate artifact or file. Never make it a version, a copy, or a part of the planner page, because the other text could be found in it.
3. Put in only the approved title and texts, plus the two labels on the envelope, "Open" and "For you", in the user's language. Always keep those labels. This covers the visible page, the page title, the file name, the artifact's description, comments, and links.
4. Leave out dates, times, places, prices, photos, and the occasion, unless the user approved them in step 1.
5. Name the file after the approved title, not "partner".
6. Read the finished page once more and check that nothing else is in it. Then tell the user to open it before sending it.

If the artifact is shared by link, remind the user that the partner may see the account name.

Keep the style block as it is and change only the text in capitals.

```html
<!DOCTYPE html>
<html lang="LANGUAGE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>APPROVED TITLE</title>
<style>
:root{color-scheme:light dark;--paper:#fff;--wash:#eef2fb;--ink:#141a45;--soft:#545b86;--line:#d3daee;--rose:#b81f5b;--on-rose:#fff;--display:Optima,Candara,"Gill Sans Nova","Noto Sans",sans-serif;--text:"Avenir Next",Avenir,"Segoe UI","Noto Sans",sans-serif}
@media(prefers-color-scheme:dark){:root{--paper:#12173a;--wash:#1b2150;--ink:#eef1ff;--soft:#aeb6e0;--line:#343c78;--rose:#ff8fb4;--on-rose:#2b0716}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:var(--paper);color:var(--ink);font:400 17px/1.55 var(--text)}
h1,h2,h3,p,ul,ol{margin:0;padding:0}ul,ol{list-style:none}h1,h2,h3{font-family:var(--display);text-wrap:balance}
a,button,summary,label{-webkit-tap-highlight-color:transparent}:focus-visible{outline:3px solid var(--rose);outline-offset:3px}
.wrap{max-width:1040px;margin:auto;padding:0 24px}.soft{color:var(--soft)}.small{font-size:.88rem}
.btn{display:inline-block;border:0;border-radius:999px;background:var(--rose);color:var(--on-rose);font:600 1rem/1 var(--text);padding:13px 22px;text-decoration:none;cursor:pointer}.btn.quiet{background:var(--wash);color:var(--ink)}
@media print{.btn,.privacy{display:none!important}}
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
</style></head>
<body><main>
<button class="envelope" type="button" aria-expanded="false" aria-controls="letter"><span class="pocket"></span><span class="flap"></span><span class="seal">OPEN</span><span class="to">FOR YOU</span></button>
<div class="letter" id="letter" hidden><h1>APPROVED TITLE</h1><ul><li>APPROVED TEXT</li></ul></div>
</main>
<script>
const b = document.querySelector(".envelope"), l = document.getElementById("letter");
b.onclick = () => { l.hidden = !l.hidden; b.setAttribute("aria-expanded", String(!l.hidden)); };
</script>
</body></html>
```
