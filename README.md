# pauseai.nl

PauseAI Nederland's site: a home page, and a page where anyone can write to members of the Tweede Kamer, asking for a pause on the most powerful AI.

It's plain HTML, CSS and JavaScript on Netlify: no build step, no cookies, no analytics, and visitors' browsers make no requests to any other site, apart from the join page, which shows pauseai.info's join form in a frame. The letter opens in the writer's own email app (a `mailto:` link), copied to PauseAI Nederland, so the site never sees or keeps anything about them.

The one piece that runs on a server is a Netlify Function, `/api/events`, which fetches PauseAI Nederland's upcoming events from Luma for the home page (see below).

## What's where

- `index.html`: the home page.
- `doe-mee/index.html`: the join page, with pauseai.info's join form in a frame (`assets/join-page.js` sizes it; its address is `joinForm` in `config.js`). The form is in English: it has no Dutch yet.
- `doneer/index.html`: the donate page: pauseai.info's Stripe links, tagged `client_reference_id=pauseai-nl`, and the bank details. Gifts go to Stichting PauseAI.
- `brief/index.html`: the letter page. `assets/letter-page.js` runs it.
- `assets/config.js`: **the settings**, such as the address every letter is copied to, the links to Luma and Instagram, and the committee the letters go to.
- `assets/copy.js`: the words that change as someone writes (the letter, its subject, the greeting). The rest of the words are in the pages' HTML. All of them are drafts for PauseAI Nederland to check.
- `assets/letter.js`: the logic, with no page in it: who gets the letter, the greeting, and the `mailto:` link.
- `data/members.json`: the Tweede Kamer's members. `SOURCES.md` says where they come from.
- `assets/events.js`: trims Luma's events and writes their dates in Dutch, for the function and the home page.
- `netlify/functions/events.mjs`: the `/api/events` function.
- `assets/fonts/`, `favicon.png`: PauseAI's fonts (with their licences) and icon, served from this site.
- `_headers`: security headers (Netlify), including a strict Content-Security-Policy: everything from this site only.

## The events on the home page

`/api/events` asks Luma's public calendar endpoint (`api.lu.ma/calendar/get-items`, no key; pauseai.info uses it too) for the calendar's upcoming events, and returns the next five as `{ name, start, end, city, url }`. Netlify's CDN keeps the answer 15 minutes. The calendar's id is in the function. If Luma fails, the home page leaves the events out and still links to the Luma calendar.

## How the letter works

- Each visitor is given a random member of the Vaste commissie voor Digitale Zaken, so letters spread across the committee. They can choose someone else, by party and then by member, or write to the whole committee in one email.
- The greeting is "Geachte heer <achternaam>," or "Geachte mevrouw <achternaam>,", with the surname's prefix capitalised ("Van der Lee"), or the full name where the Kamer gives no gender. For the whole committee it's "Geachte leden van de vaste commissie voor Digitale Zaken,".
- The email is copied (Cc) to the address in `config.js`, and the page says so before the button.
- Some email apps cut a long `mailto:` link short. When the link is longer than `mailtoLimit` in `config.js`, which writing to the whole committee is, the page also offers buttons to copy the addresses and the text.

## Running it

Any static file server, from this folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` as a file doesn't work, as the page fetches `data/members.json`. A plain file server doesn't run the events function, so the home page shows no events; `netlify dev` runs it.

The tests (Node 20 or later):

```bash
npm test
```

## Updating members.json

Members change between elections, and when one leaves. To update the list:

1. Get Zolm's latest `NL/members.json` (from Zolm, in Zolm's country format).
2. Keep the Tweede Kamer's members (`parliament_id` is `nl-tk`), each as `{ key, name, lastName, gender, party, committees, email }`, from Zolm's `external_key`, `full_name`, `last_name`, `gender`, `party`, the names of its `committees`, and `email`, sorted by surname. Leave out `email` where Zolm has none.
3. Run `npm test`, which checks there are 150, each once, with addresses at tweedekamer.nl.
4. Change the date in `SOURCES.md`.

A one-off script for step 2, given Zolm's file:

```bash
node -e '
const fs = require("fs");
const all = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const out = all
  .filter((m) => m.parliament_id === "nl-tk")
  .sort((a, b) => a.last_name.localeCompare(b.last_name, "nl") || a.first_name.localeCompare(b.first_name, "nl"))
  .map((m) => ({
    key: m.external_key, name: m.full_name, lastName: m.last_name, gender: m.gender ?? "x", party: m.party,
    committees: (m.committees ?? []).map((c) => c.name).sort(), ...(m.email ? { email: m.email } : {}),
  }));
fs.writeFileSync("data/members.json", JSON.stringify(out, null, 1));
console.log(out.length, "members");
' path/to/zolm/NL/members.json
```
