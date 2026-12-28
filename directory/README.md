# Hushaway

Hushaway plans a weekend away for two in Claude, and keeps it a surprise if you want. It also handles the bigger ones: anniversaries, proposals, and honeymoons.

## Try it

- "A surprise weekend in Rome in April, from Vienna, 800 euros for two."
- "I want to propose in Santorini in May. We fly from Vienna and have 1,500 euros."
- "Help us plan a ten-day honeymoon in Portugal with beaches and good food."

Claude asks at most one short set of questions, searches live flights and hotels, plans each day, and adds a backup plan for bad weather.

## What you get

- **Live prices** for flights from Kiwi.com and hotels from trivago. No API keys needed.
- **A trip page for you** with the budget, booking links, a schedule, and messages to send to hotels or photographers.
- **A sealed envelope for your partner:** a separate page meant to show only the title and text you approve. If you choose it, you get a link instead, which opens as an envelope and has buttons for your phone's apps, WhatsApp, Viber, and email. Read it yourself before you send it.

Hushaway does not book or pay for anything. You open the links and book on the supplier's own site. Prices can change until you do.

## What it runs, sends, and stores

- **Runs:** nothing on your computer. The plugin is instructions for Claude and connections to two public travel services.
- **Sends:** flight searches go to `mcp.kiwi.com` and hotel searches go to `mcp.trivago.com`. They contain places, dates, number of travelers, your country, currency, and filters. Claude is told never to include the occasion, names, or the surprise.
- **Researches:** a small helper agent, `trip-search`, runs the searches and uses Claude's web search for facts such as opening hours.
- **Links, only if you choose them:** Claude asks each time before it makes an envelope link. The link contains the text you approved and opens a page of the author at `subzone.github.io/hushaway`, hosted by GitHub Pages. The page stores nothing. The text is in the part of the link after `#`, which browsers do not send to the server. Anyone with the link can read it, and a sent link cannot be taken back.
- **Stores:** the plan stays in your Claude conversation and in the pages Claude creates for you. The author receives none of it.

See the [privacy policy](https://github.com/subzone/hushaway/blob/main/PRIVACY.md).

## Full edition

The [edition on GitHub](https://github.com/subzone/hushaway) runs a small program on your computer. It adds saved trips, photos, a calendar file, and checks that keep surprise details out of your partner's envelope. Install one edition, not both.

Hushaway is an independent project. It is not affiliated with or endorsed by Kiwi.com, trivago, or Anthropic.
