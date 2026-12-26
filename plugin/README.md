# Hushaway

Hushaway plans a weekend away for two in Claude, and keeps it a surprise if you want. It also handles the bigger ones: anniversaries, proposals, and honeymoons.

Tell Claude something like "A surprise weekend in Rome in April, from Vienna, 800 euros for two". It asks at most one short set of questions, searches live flights and hotels, plans each day, and adds a backup plan for bad weather.

## What you get

- **Live prices** for flights from Kiwi.com and hotels from trivago. No API keys or accounts needed.
- **A trip page for you** with photos, budget, booking links, a schedule, and messages to send to hotels or photographers.
- **A sealed envelope for your partner:** a separate page that shows only the title and the text you approve.
- **An envelope you can send:** one link with a preview and buttons for your phone's apps, WhatsApp, Viber, and email. Send the teaser to your partner, or the booking to someone you trust. With Gmail connected, Claude can email it after you approve the recipient and text.
- **A calendar file** with neutral titles, so a surprise does not show up on a shared screen.
- **Warnings** about overlapping plans, an exceeded budget, old prices, or a missing backup plan.

Hushaway does not book or pay for anything. You open the links and book on the supplier's own site. Prices can change until you do.

## Install

```bash
claude plugin marketplace add subzone/hushaway
```

```bash
claude plugin install hushaway@hushaway
```

It needs Node.js 22 or newer. Start a new session afterwards and describe your trip, or run `/hushaway:special-occasion-trip`.

## What it runs, sends, and stores

- **Runs:** one local program, `server.mjs`, started with `node`. It is built from the readable source in `src/` and has no install scripts or hooks.
- **Sends:** flight searches go to `mcp.kiwi.com` and hotel searches go to `mcp.trivago.com`. They contain cities or map coordinates, dates, two travelers, currency, and filters. Hotel searches also contain your country. The occasion, names, and the surprise are never included.
- **Fetches:** photos for your trip page from `images.kiwi.com` and `imgcy.trivago.com`. They are saved inside the page, so opening it contacts nobody.
- **Links:** an envelope link opens a page at `subzone.github.io/hushaway`, hosted by GitHub Pages. The text is in the part of the link after `#`, which browsers do not send to the server. Anyone with the link can read it, and a sent link cannot be taken back. The preview with the send buttons is on the same page.
- **Researches:** a small helper agent, `trip-researcher`, uses Claude's web search for facts such as opening hours.
- **Stores:** trips in `~/.hushaway` on your computer, and pages and calendars in `trip-plans/` in the folder you have open. Git ignores that folder. Set `HUSHAWAY_DATA` to store trips elsewhere.

There is no analytics, and nothing is sent to the author. Ask Claude to delete a trip to remove it and its files. See the [privacy policy](https://github.com/subzone/hushaway/blob/main/PRIVACY.md).

Hushaway is an independent project. It is not affiliated with or endorsed by Kiwi.com, trivago, or Anthropic.
