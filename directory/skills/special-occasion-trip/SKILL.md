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

Every question costs the user a step. Before asking, check whether you can assume the answer, say so, and let them correct it.

- Ask one card before the plan, and no more. Use the `AskUserQuestion` tool when it is available: up to four questions, two to four short options each, in the user's language. It adds its own "Other" field, so never add one.
- If the tool is not available, ask everything in one short message that can be answered in one line, with an example answer.
- Make options concrete: budgets as ranges in the user's currency, dates as real upcoming weekends.
- Never ask for something the user already told you, and never ask "shall I continue?". Continue.

## 1. Ask only what blocks the search

A search needs three things: **when, from where, and the total budget for two**. Ask for the missing ones on one card. Offer real dates at once, not first a month and then a date. If the user named only a month, choose a weekend in it yourself and say which. If the user has no destination, add one question about the kind of place. If nothing is missing, ask nothing.

Assume the rest and state it in one line, such as "I assumed two nights, a surprise, and a relaxed pace. Tell me if that is wrong.":

| Not said | Assume |
| :--- | :--- |
| Occasion | Weekend getaway |
| Length | Friday to Sunday; 7 nights for a honeymoon |
| Surprise | Yes if the user speaks of a surprise or a proposal, otherwise no |
| First and last day | Leave Friday after work, back Sunday evening |
| Pace and tastes | Good food, one highlight a day, free time |
| Proposal | Private, near sunset, no photographer |

For a proposal or an anniversary, you may use one question on the card for the detail that matters most, such as private or public, or a place they both love. Choose a neutral title such as "A weekend in May".

## 2. Choose the place

If the user named a destination, skip this step. Otherwise offer three clearly different ones on one card, each with a live price, why it fits, and one drawback, with your recommendation first. After the choice, go straight to the finished plan.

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
- Choose the flight, hotel, and moment yourself, within the budget. Do not stop to ask. Name the best alternative to each with its price, so the user can swap it with one word.

Before you show the plan, check it: no overlapping times, enough time between the flight and the first plan, total within budget, a backup for the moment, and local times throughout. Fix or mention each problem.

## 5. Show and book

- Finish in one go: search, plan, and page, without stopping in between.
- **Planner page:** follow [references/planner-page.md](references/planner-page.md). Make it an artifact when you can, otherwise an HTML file in the open folder.
- Before booking, repeat the search for the selected flight and hotel. Say if the price or terms changed.
- Give the links in booking order. The user signs in and pays on the supplier's site. You cannot book or pay, so never say that something is booked until the user confirms it.

## 6. Send the envelope

When the user says the trip is booked, or asks for an envelope, write it at once. It is a link that opens as a sealed envelope on any phone. Do not ask who it is for or how to send it:

- **For the partner** by default: only a teaser. No place, dates, or booking.
- **For someone they trust**, such as whoever watches the kids, when the user mentions one: dates, flight, and hotel, as booked.

Leave out booking codes, document numbers, and payment details, even if the user mentions them.

Build the link by hand in this form, on one line, and give it as one link, such as "Check and send":

https://subzone.github.io/hushaway/#send~en~This_is_for_you:~Pack_for_two_days~Friday._Leave_the_rest_to_me.~end

- The parts, separated by `~`: the word send, the two-letter language code, the message sent with the link, the headline, up to eight lines of text, the word end.
- Write `_` for each space. Do not use `~`, `_`, `%`, `#`, brackets, or quotation marks in the texts. Keep letters such as č or é as they are.
- Keep it short: a headline of up to 60 characters, and lines of up to 100.

Also show the message, headline, and lines in your reply, so the user can check them. The link opens a preview with buttons for the phone's apps, WhatsApp, Viber, and email. The user picks the person and sends; you cannot do that. Say once that anyone with the link can read it. Never say it was sent unless the user told you.

## Always

- **Surprise:** remind the planner once, before booking, that airline and hotel emails, loyalty apps, and card statements can reveal the trip. Suggest an email address the partner does not see. If they share a Claude account or device, the conversation itself can reveal it too.
- **Tickets:** names must match the passport the traveler will carry. After a wedding, book in the name on the current passport. Never guess the partner's name or date of birth.
- **Ring:** carry it in hand luggage.
- **Entry rules and visas:** link to the official government source.
- Never ask for passwords, card numbers, one-time codes, or passport numbers.
