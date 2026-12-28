# Privacy policy

Last updated: 26 December 2026

Hushaway is a plugin for Claude. The author does not operate a server for it and receives no data from it. It has no analytics.

There are two editions. The **full edition**, installed from GitHub, runs a small program on your computer. The **directory edition**, made for the Claude directory, only gives Claude instructions and connects it to Kiwi.com and trivago.

## Directory edition

It runs nothing on your computer. The plan stays in your Claude conversation and in the pages Claude creates for you, until you delete them. Claude sends flight searches to Kiwi.com and hotel searches to trivago: places, dates, number of travelers, your country, currency, and filters. Claude is told never to include the occasion, names, or the surprise. An envelope is a page in Claude unless you choose a link; Claude asks before it makes one. Anthropic processes the conversation, including web searches, under its own terms.

## Full edition: stored on your computer

- Trip details you give Claude, such as dates, budget, notes, plans, and messages, are stored as files in `~/.hushaway`, or in the folder set in `HUSHAWAY_DATA`.
- Trip pages and calendar files are stored in `trip-plans/` in the folder you have open.

They stay there until you delete them. Ask Claude to delete a trip, or delete the files yourself.

## Full edition: sent to others

- **Kiwi.com** receives flight searches: cities, dates, two travelers, currency, and filters.
- **trivago** receives hotel searches: map coordinates, dates, two travelers, your country, currency, and filters.
- **Kiwi.com and trivago image servers** receive a request for each photo when your trip page is created.
- **Anthropic** processes your conversation with Claude, including web searches made for the trip, under its own terms.

As with any web request, these services can see your IP address. The full edition does not send them the occasion, names, or your notes. When you open a booking link, that site's own privacy policy applies.

## Both editions: envelope links

- **GitHub Pages** hosts the page that opens envelope links. When you preview or someone opens an envelope, GitHub receives a normal page request. The text of the envelope is in the part of the link after `#`, which browsers do not send to GitHub.
- **The app you choose**, such as WhatsApp, Viber, or your email service, receives the whole link and message when you send an envelope. If you ask Claude to email it, Claude uses your connected email service.

Anyone with an envelope link can read its text. A link cannot be taken back or deleted by the author, because the text is stored only in the link.

## Both editions: what is not collected

Hushaway does not ask for passwords, payment details, or passport numbers. It is not intended for people under 18.

## Questions

Open an issue at https://github.com/subzone/hushaway/issues. Issues are public, so leave out personal and trip details.
