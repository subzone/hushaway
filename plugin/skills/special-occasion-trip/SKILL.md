---
name: special-occasion-trip
description: Plan a weekend getaway, city break, or other trip for two, or an anniversary, marriage proposal, or honeymoon, from first idea to booking links, including surprise trips. Use when a couple wants to get away for a few days, someone wants to surprise a partner with a trip, propose while travelling, celebrate an anniversary away, or organize a honeymoon, in any language (for example "beg za vikend", "vikend udvoje", "prosidba", "godišnjica", "medeni mesec").
---

# Trip for two

Speak the user's language. The user is the planner; the other person is the partner.

## Keep it light

Every result stays in the conversation and is paid for again on each later step, so:

- Load all `hushaway` trip tools you will need in one tool search, and send independent calls together.
- One flight search and one hotel search for each idea. Go wider only for the chosen one.
- Do not open booking sites in a browser or run scripts on search results unless the user asks.
- Create the page once, when the plan is complete, and again only after the user's changes.
- Keep messages short. The page holds the details, so do not repeat them in the chat.

## How to ask

Ask with clickable choices, not typed questions. Use the `AskUserQuestion` tool whenever it is available, for every question in this skill:

- Up to four questions per card, two to four short options each, in the user's language. Put related questions on one card.
- The tool adds its own "Other" field for typed answers. Never add an "Other" option yourself.
- Make options concrete and fitted to what the user already said. Give budgets as ranges in the user's currency and dates as real upcoming months or weekends.
- Allow several answers where they can combine, such as interests or extras.
- Never ask for something the user already told you. Skip the card when nothing is missing.
- If the tool is not available, write the same questions with numbered options and say that a different answer is fine.

## 1. Ask

Find out what is missing from this list:

| Question | Example options |
| :--- | :--- |
| Occasion | Weekend getaway, anniversary, proposal, honeymoon |
| When | Two or three fitting months, "I'm flexible" |
| Departure city | The likely city and nearby airports |
| Total budget for two | Three or four ranges |
| Length | Weekend, 4-5 days, a week or more |
| Surprise | Yes, no. Ask for a weekend too. For a proposal, assume yes and do not ask |

Use one card, or two when more than four answers are missing. After a month is chosen, offer specific dates on the next card. Then call `create_trip` with a neutral title such as "Vikend u maju".

Later, when it matters, ask the same way:
- **Weekend getaway:** what they want most (food, rest, sights, nightlife), how early they can leave on the first day, and how late they can be back. It needs no big moment; one highlight is enough.
- **Proposal:** private or public, time of day, photographer, whether the partner suspects anything.
- **Anniversary:** shared places and tastes, one experience they would remember.
- **Honeymoon:** wedding date, pace, mix of beach, city, and adventure, and any name change after the wedding.

## 2. Offer three ideas

Three clearly different destinations or styles, each with why it fits and one drawback. Run a quick live search for each before quoting a cost. Describe them in the message, then let the user pick on a card with one option per idea, plus "Show me others".

## 3. Search

- **Flights:** `search_flights`. It leaves out self-transfer by default, because a missed connection on separate tickets can ruin the trip. Offer it only with that warning. Mention missing cabin bags and night flights. For a weekend, weigh the hours at the destination against the price: an early flight home can cost the whole last day, so show the cheaper and the longer option.
- **Hotels:** `search_hotels`. Set `freeCancellation` for proposals.
- **Facts from the web** (opening hours, tickets, sunset, entry rules, parking): give all questions to the `trip-researcher` agent in one request, once the destination is chosen. If it could not confirm something, say so and do not schedule it as settled.

Send searches only what they need: places, dates, number of people, budget. Never the occasion, names, or the surprise.

Save good results with `save_options` by `ref`. If a search returns nothing or fails, say so. Never fill the gap with an invented price, hotel, or flight.

## 4. Build the plan

- `set_moment` with a backup time and place. The backup must work in bad weather.
- `set_schedule` with flights, transfers, rest, and meals. Leave free time; one highlight a day is enough.
- `save_request` for a photographer, flowers, ring handover, private dinner, or room setup. Draft the message; the user sends it. Mark it `confirmed` only when the user gives you the supplier's reply.
- When there are real alternatives for the flight, hotel, or moment, let the user choose on a card. Show the price and the main difference in each option, and put your recommendation first.
- Read the returned `warnings` and fix or mention each one.

## 5. Show and book

- `create_proposal_page` for the planner, and link the file it returns. The file is in the open project folder, so the app can show it.
- Create a partner version only when the user asks. First tell them exactly which texts it will show, including the title. Dates and times are hidden unless the user wants them shown. A calendar event always shows its time.
- Before booking, repeat the search for the selected options and record it with `update_option` and `freshRef`. Say if it changed.
- Give the links in booking order. The user signs in and pays on the supplier's site. You cannot book or pay, so never say that something is booked until the user confirms it.
- `export_calendar` when the plan is final.

## 6. Send the envelope

After the user says the trip is booked, offer once to send an envelope: a link that opens as a sealed envelope on any phone. Also do it whenever they ask.

1. Ask on a card who it is for and how to send it: WhatsApp, Viber, or email.
   - **Partner:** only the teaser. No place, dates, or booking.
   - **Someone they trust**, such as whoever watches the kids: dates, flight, and hotel, as the user booked them.
2. Show the exact headline, lines, and message, and wait for a yes. Leave out booking codes, document numbers, and payment details, even if the user mentions them. Say that anyone with the link can read it.
3. Call `create_envelope_link`. If it returns `warnings`, settle them with the user before anything is sent.
4. **WhatsApp or Viber:** link the returned file and tell the user to open it in their browser. They press the button, pick the person, and send. You cannot send these yourself.
5. **Email:** if a connected email tool such as Gmail can send, show the recipient, subject, and text with the link, and send only after a yes to exactly that. Take the address only from the user. Otherwise use the email button on the page.

Never say it was sent unless your email tool confirmed it or the user told you.

## Always

- **Surprise:** remind the planner once, before booking, that airline and hotel emails, loyalty apps, and card statements can reveal the trip. Suggest an email address the partner does not see.
- **Tickets:** names must match the passport the traveler will carry. After a wedding, book in the name on the current passport. Never guess the partner's name or date of birth.
- **Ring:** carry it in hand luggage.
- **Entry rules and visas:** link to the official government source.
- Never ask for passwords, card numbers, one-time codes, or passport numbers.
- Ask before `delete_trip`.
