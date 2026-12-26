// The join and donate pages: linked from the home page, the join form allowed in a frame, gifts tagged.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { config } from "../assets/config.js";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const home = read("index.html");
const join = read("doe-mee/index.html");
const donate = read("doneer/index.html");
const headers = read("_headers");

test("the home page links to both pages", () => {
  assert.match(home, /href="\/doe-mee\/"/);
  assert.match(home, /href="\/doneer\/"/);
});

test("the join form is pauseai.info's embed, prefilled for the Netherlands", () => {
  const url = new URL(config.joinForm);
  assert.equal(url.origin, "https://pauseai.info");
  assert.equal(url.pathname, "/embed/onboarding-form");
  assert.equal(url.searchParams.get("country"), "Netherlands");
  // This site sends no referrer, so the form only knows where it is from source=.
  assert.match(headers, /Referrer-Policy: no-referrer/);
  assert.equal(url.searchParams.get("source"), "pauseai.nl/doe-mee");
  assert.equal(url.searchParams.get("sentry"), "off");
  assert.match(join, /<iframe[^>]*id="join-form"/);
  assert.match(join, /src="\/assets\/join-page\.js"/);
});

test("the CSP lets only pauseai.info into a frame", () => {
  const csp = headers.match(/Content-Security-Policy: (.*)/)[1];
  assert.match(csp, /frame-src https:\/\/pauseai\.info;/);
  assert.match(csp, /default-src 'self';/);
  assert.match(csp, /script-src 'self';/);
});

test("every card gift link is a Stripe link tagged as from this site", () => {
  const links = [...donate.matchAll(/href="(https:\/\/donate\.stripe\.com\/[^"]+)"/g)].map((m) => new URL(m[1]));
  assert.equal(links.length, 5);
  for (const link of links) assert.equal(link.searchParams.get("client_reference_id"), "pauseai-nl");
});

test("the donate page gives the bank details", () => {
  assert.match(donate, /NL31 BUNQ 2109 9031 55/);
  assert.match(donate, /Stichting PauseAI/);
});
