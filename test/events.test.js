import assert from "node:assert/strict";
import { test } from "node:test";
import { trimEvents, when } from "../assets/events.js";

const now = new Date("2026-12-14T09:00:00Z");
const entry = (event) => ({ api_id: "x", event, calendar: { name: "PauseAI Nederland" } });

test("trimEvents keeps name, start, end, city and a full Luma URL, soonest first", () => {
  const answer = {
    entries: [
      entry({
        name: "Protest in Den Haag",
        start_at: "2027-01-10T13:00:00.000Z",
        end_at: "2027-01-10T15:00:00.000Z",
        url: "abc123",
        location_type: "offline",
        geo_address_info: { city: "The Hague", localized: { nl: { city: "Den Haag" } }, full_address: "Plein, The Hague" },
        hosts: [{ name: "someone" }],
      }),
      entry({ name: "Online kennismaking", start_at: "2026-12-20T19:00:00.000Z", url: "https://luma.com/xyz", location_type: "meet", geo_address_info: null }),
    ],
  };
  assert.deepEqual(trimEvents(answer, { now }), [
    { name: "Online kennismaking", start: "2026-12-20T19:00:00.000Z", end: null, city: "Online", url: "https://luma.com/xyz" },
    { name: "Protest in Den Haag", start: "2027-01-10T13:00:00.000Z", end: "2027-01-10T15:00:00.000Z", city: "Den Haag", url: "https://luma.com/abc123" },
  ]);
});

test("trimEvents leaves out past and broken events, and keeps at most `limit`", () => {
  const future = (n) => entry({ name: `E${n}`, start_at: `2027-02-0${n}T10:00:00Z`, url: `e${n}` });
  const answer = {
    entries: [
      entry({ name: "Gisteren", start_at: "2026-12-13T10:00:00Z", end_at: "2026-12-13T12:00:00Z", url: "old" }),
      entry({ name: "", start_at: "2027-01-01T10:00:00Z" }),
      entry({ name: "Geen datum", start_at: "nonsense" }),
      { event: null },
      ...[1, 2, 3, 4, 5, 6].map(future),
    ],
  };
  const trimmed = trimEvents(answer, { now, limit: 5 });
  assert.deepEqual(trimmed.map((event) => event.name), ["E1", "E2", "E3", "E4", "E5"]);
  assert.equal(trimmed[0].city, null);
  assert.equal(trimEvents({ entries: [entry({ name: "A", start_at: "2027-01-01T10:00:00Z", location_type: "offline", geo_address_info: { city: "Utrecht" } })] }, { now })[0].city, "Utrecht");
});

test("trimEvents copes with an answer that isn't Luma's", () => {
  assert.deepEqual(trimEvents(null, { now }), []);
  assert.deepEqual(trimEvents({ entries: "no" }, { now }), []);
});

test("when writes the start in Dutch, in Amsterdam time", () => {
  // 13:00 UTC in winter is 14:00 in Amsterdam; 19:30 UTC in summer is 21:30.
  assert.deepEqual(when("2027-01-09T13:00:00.000Z"), { weekday: "za", day: "9", month: "jan", time: "14:00" });
  assert.deepEqual(when("2027-06-30T19:30:00.000Z"), { weekday: "wo", day: "30", month: "jun", time: "21:30" });
  // Just before midnight UTC is already the next day in Amsterdam.
  assert.equal(when("2026-12-31T23:30:00.000Z").day, "1");
});

test("the function returns trimmed events with cache headers, and fails quietly", async (t) => {
  const { default: events } = await import("../netlify/functions/events.mjs");
  const realFetch = globalThis.fetch;
  t.after(() => { globalThis.fetch = realFetch; });
  t.mock.method(console, "error", () => {});

  let asked;
  globalThis.fetch = async (url, options) => {
    asked = { url, options };
    return Response.json({ entries: [entry({ name: "Demo", start_at: "2099-01-01T10:00:00Z", url: "demo" })] });
  };
  const ok = await events();
  assert.equal(ok.status, 200);
  assert.match(asked.url, /^https:\/\/api\.lu\.ma\/calendar\/get-items\?calendar_api_id=cal-0dMbO8NmMCgRASa&period=future/);
  assert.match(asked.options.headers["User-Agent"], /PauseAI-Nederland/);
  assert.match(ok.headers.get("Netlify-CDN-Cache-Control"), /s-maxage=900/);
  assert.deepEqual((await ok.json()).events.map((event) => event.url), ["https://luma.com/demo"]);

  globalThis.fetch = async () => new Response("busy", { status: 429 });
  const failed = await events();
  assert.equal(failed.status, 502);
  assert.equal(failed.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await failed.json(), { events: null });
});
