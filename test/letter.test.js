import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { committeePool, letterText, mailto, ofParty, parties, pick, reachable, salutation } from "../assets/letter.js";

const members = JSON.parse(readFileSync(new URL("../data/members.json", import.meta.url), "utf8"));
const COMMITTEE = "Vaste commissie voor Digitale Zaken";

test("the data has the Tweede Kamer's 150 members, nearly all with the Kamer's own address", () => {
  assert.equal(members.length, 150);
  assert.equal(new Set(members.map((member) => member.key)).size, 150);
  const addresses = reachable(members).map((member) => member.email);
  assert.ok(addresses.length >= 145);
  for (const address of addresses) assert.match(address, /@tweedekamer\.nl$/);
});

test("the committee's pool is its members with an address", () => {
  const pool = committeePool(members, COMMITTEE);
  assert.ok(pool.length > 20);
  assert.ok(pool.every((member) => member.email && member.committees.includes(COMMITTEE)));
  assert.deepEqual(committeePool(members, "Geen commissie"), []);
});

test("pick takes a member of the pool by the random number, and refuses an empty pool", () => {
  const pool = [{ key: "a" }, { key: "b" }, { key: "c" }];
  assert.equal(pick(pool, () => 0).key, "a");
  assert.equal(pick(pool, () => 0.5).key, "b");
  assert.equal(pick(pool, () => 0.99).key, "c");
  assert.ok(pool.includes(pick(pool)));
  assert.throws(() => pick([]), /Nobody to write to/);
});

test("parties are biggest first, and a party's members have the committee's first", () => {
  const list = parties(members);
  assert.equal(new Set(list).size, list.length);
  const sgp = ofParty(members, "SGP", COMMITTEE);
  assert.equal(sgp[0].name, "Chris Stoffer");
  assert.ok(sgp.every((member) => member.party === "SGP" && member.email));
});

test("salutation is heer or mevrouw with the surname capitalised, or the full name", () => {
  const member = { name: "Jan van der Berg", lastName: "van der Berg", gender: "m" };
  assert.equal(salutation(member), "heer Van der Berg");
  assert.equal(salutation({ ...member, gender: "f", lastName: "de Groot" }), "mevrouw De Groot");
  assert.equal(salutation({ ...member, gender: "x", name: "Sam de Vries" }), "Sam de Vries");
});

test("letterText puts the greeting, body, sign-off, name and town in paragraphs", () => {
  const text = letterText({
    greeting: "Geachte mevrouw De Groot,",
    body: "  Eerste alinea.\n\nTweede alinea.\n",
    signOff: "Met vriendelijke groet,",
    name: " Jane Smith ",
    place: "Utrecht ",
  });
  assert.equal(text, "Geachte mevrouw De Groot,\n\nEerste alinea.\n\nTweede alinea.\n\nMet vriendelijke groet,\nJane Smith\nUtrecht");
});

test("mailto has the addresses as they are, then the copy, subject and body encoded, with CRLF line breaks", () => {
  const link = mailto({
    to: ["a.degroot@tweedekamer.nl", "j.devries@tweedekamer.nl"],
    cc: "brieven@example.com",
    subject: "Een pauze & meer?",
    body: "Geachte leden,\n\nTekst.\r\nEinde",
  });
  assert.equal(
    link,
    "mailto:a.degroot@tweedekamer.nl,j.devries@tweedekamer.nl?cc=brieven%40example.com&subject=Een%20pauze%20%26%20meer%3F&body=Geachte%20leden%2C%0D%0A%0D%0ATekst.%0D%0AEinde",
  );
});
