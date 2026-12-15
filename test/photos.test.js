// Every photo the home page uses is in the repo, small enough for a phone, and described for screen readers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("index.html", root), "utf8");
const css = readFileSync(new URL("assets/style.css", root), "utf8");

const MAX_BYTES = 300 * 1024;

const imgTags = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
const photoPaths = [
  ...imgTags.map((tag) => tag.match(/\bsrc="([^"]+)"/)[1]),
  html.match(/property="og:image" content="https:\/\/pauseai\.nl([^"]+)"/)[1],
];
if (/class="hero has-photo"/.test(html)) photoPaths.push(css.match(/url\("(\/assets\/hero\.jpg)"\)/)[1]);

test("the home page uses photos", () => {
  assert.ok(photoPaths.length >= 3, `found ${photoPaths.length}`);
  assert.match(html, /class="hero has-photo"/);
});

for (const path of photoPaths) {
  test(`${path} exists and is under 300 KB`, () => {
    const file = new URL(path.slice(1), root);
    assert.ok(existsSync(file), `${path} is missing`);
    assert.ok(statSync(file).size <= MAX_BYTES, `${path} is ${statSync(file).size} bytes`);
  });
}

test("every <img> has alt text and its size", () => {
  for (const tag of imgTags) {
    assert.match(tag, /\balt="[^"]{10,}"/, tag);
    assert.match(tag, /\bwidth="\d+"/, tag);
    assert.match(tag, /\bheight="\d+"/, tag);
  }
});
