---
name: special-occasion-trip
description: Plan a weekend getaway, city break, or other trip for two, or an anniversary, marriage proposal, or honeymoon, from first idea to booking links, including surprise trips. Use when a couple wants to get away for a few days, someone wants to surprise a partner with a trip, propose while travelling, celebrate an anniversary away, or organize a honeymoon, in any language (for example "beg za vikend", "vikend udvoje", "prosidba", "godišnjica", "medeni mesec").
---

# Trip for two

Speak the user's language. The user is the planner; the other person is the partner.

## Keep it light

Search results are long, and everything in the conversation is paid for again on each later step, so:

- Give searches and web questions to the `trip-search` agent, several in one request. If agents are not available, or the agent says it has no flight or hotel search tool, call the Kiwi and trivago tools yourself with tight filters.
- One flight search and one hotel search for each idea. Go wider only for the chosen one.
- Ask the web at most five questions for a trip, only ones that change the plan. Do not check prices of small things, compare hotel rooms on the web, or send a second round of web research unless the user asks. Put what stays open into the message to the hotel or restaurant.
- Do not open booking sites in a browser unless the user asks.
- Write the page directly from the template, not with a program that builds it.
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

Use one card, or two when more than four answers are missing. After a month is chosen, offer specific dates on the next card. Give the trip a neutral title such as "A weekend in May".

Later, when it matters, ask the same way:
- **Weekend getaway:** what they want most (food, rest, sights, nightlife), how early they can leave on the first day, and how late they can be back. It needs no big moment; one highlight is enough.
- **Proposal:** private or public, time of day, photographer, whether the partner suspects anything.
- **Anniversary:** shared places and tastes, one experience they would remember.
- **Honeymoon:** wedding date, pace, mix of beach, city, and adventure, and any name change after the wedding.

## 2. Offer three ideas

Three clearly different destinations or styles, each with why it fits and one drawback. Run a quick live search for each before quoting a cost. Describe them in the message, then let the user pick on a card with one option per idea, plus "Show me others". Skip this step when the user already chose the destination.

## 3. Search

- **Flights:** leave out self-transfer, because a missed connection on separate tickets can ruin the trip. Offer it only with that warning. Mention missing cabin bags and night flights. For a weekend, weigh the hours at the destination against the price: an early flight home can cost the whole last day, so show the cheaper and the longer option.
- **Hotels:** ask for free cancellation for proposals.
- **Facts from the web** (opening hours, tickets, sunset, entry rules, parking): ask once the destination is chosen. If something is not confirmed, say so and do not schedule it as settled.

Send searches only what they need: places, dates, number of people, country, currency, and filters. Never the occasion, names, or the surprise.

If a search returns nothing or fails, say so. Never fill the gap with an invented price, hotel, flight, or link.

## 4. Build the plan

- **The moment:** time, place, and a backup time and place. The backup must work in bad weather.
- **Schedule:** flights, transfers, rest, and meals. Leave free time; one highlight a day is enough.
- **Messages:** draft what to send to a photographer, florist, restaurant, or hotel. The user sends them. Call something confirmed only when the user gives you the supplier's reply.
- When there are real alternatives for the flight, hotel, or moment, let the user choose on a card. Show the price and the main difference in each option, and put your recommendation first.

Before you show the plan, check it: no overlapping times, enough time between the flight and the first plan, total within budget, a backup for the moment, and local times throughout. Fix or mention each problem.

## 5. Show and book

- **Planner page:** follow [references/planner-page.md](references/planner-page.md). Make it an artifact when you can, otherwise an HTML file in the open folder.
- **Partner page:** only when the user asks. Follow [references/partner-page.md](references/partner-page.md).
- Before booking, repeat the search for the selected flight and hotel. Say if the price or terms changed.
- Give the links in booking order. The user signs in and pays on the supplier's site. You cannot book or pay, so never say that something is booked until the user confirms it.

## Always

- **Surprise:** remind the planner once, before booking, that airline and hotel emails, loyalty apps, and card statements can reveal the trip. Suggest an email address the partner does not see. If they share a Claude account or device, the conversation itself can reveal it too.
- **Tickets:** names must match the passport the traveler will carry. After a wedding, book in the name on the current passport. Never guess the partner's name or date of birth.
- **Ring:** carry it in hand luggage.
- **Entry rules and visas:** link to the official government source.
- Never ask for passwords, card numbers, one-time codes, or passport numbers.
