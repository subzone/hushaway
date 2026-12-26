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

For a proposal or an anniversary, you may use one question on the card for the detail that matters most, such as private or public, or a place they both love. Choose a neutral title such as "Vikend u maju", and call `create_trip`.

## 2. Choose the place

If the user named a destination, skip this step. Otherwise offer three clearly different ones on one card, each with a live price, why it fits, and one drawback, with your recommendation first. After the choice, go straight to the finished plan.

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
- Choose the flight, hotel, and moment yourself, within the budget. Do not stop to ask. Name the best alternative to each with its price, so the user can swap it with one word.
- Read the returned `warnings` and fix or mention each one.

## 5. Show and book

- Finish in one go: search, plan, and page, without stopping in between. Then call `create_proposal_page` for the planner, and link the file it returns. The file is in the open project folder, so the app can show it.
- Create a partner page or calendar only when the user asks; the envelope link in step 6 is the quicker way. First tell them exactly which texts it will show, including the title. Dates and times are hidden unless the user wants them shown. A calendar event always shows its time.
- Before booking, repeat the search for the selected options and record it with `update_option` and `freshRef`. Say if it changed.
- Give the links in booking order. The user signs in and pays on the supplier's site. You cannot book or pay, so never say that something is booked until the user confirms it.
- `export_calendar` when the plan is final.

## 6. Send the envelope

When the user says the trip is booked, or asks for an envelope, write it at once. It is a link that opens as a sealed envelope on any phone. Do not ask who it is for or how to send it:

- **For the partner** by default: only a teaser. No place, dates, or booking.
- **For someone they trust**, such as whoever watches the kids, when the user mentions one: dates, flight, and hotel, as booked.

Leave out booking codes, document numbers, and payment details, even if the user mentions them.

1. Call `create_envelope_link`. Settle its `warnings` with the user before you give any link.
2. Show the message, headline, and lines, then `sendLink` as one link, such as "Check and send". It opens a preview with buttons for the phone's apps, WhatsApp, Viber, and email. The user picks the person and sends; you cannot do that. Say once that anyone with the link can read it.
3. If the user wants other words, call the tool again.
4. **If they ask you to email it** and a connected email tool such as Gmail can send, show the recipient, subject, and text with `link`, and send only after a yes to exactly that. Take the address only from the user.

Never say it was sent unless your email tool confirmed it or the user told you.

## Always

- **Surprise:** remind the planner once, before booking, that airline and hotel emails, loyalty apps, and card statements can reveal the trip. Suggest an email address the partner does not see.
- **Tickets:** names must match the passport the traveler will carry. After a wedding, book in the name on the current passport. Never guess the partner's name or date of birth.
- **Ring:** carry it in hand luggage.
- **Entry rules and visas:** link to the official government source.
- Never ask for passwords, card numbers, one-time codes, or passport numbers.
- Ask before `delete_trip`.
