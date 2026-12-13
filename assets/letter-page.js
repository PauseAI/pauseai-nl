import { config } from "./config.js";
import { copy } from "./copy.js";
import { committeePool, letterText, mailto, ofParty, parties, pick, reachable, salutation } from "./letter.js";

// The letter page: the supporter's name and town, whom it goes to, the letter, and the email it opens in their
// own email app. Nothing is sent to or kept by the site.

const $ = (id) => document.getElementById(id);
const members = await (await fetch("/data/members.json")).json();
const pool = committeePool(members, config.committee);
const onCommittee = (member) => member.committees.includes(config.committee);

const state = {
  mode: "one",
  // A random member of the committee, so the letters spread across it.
  member: pick(pool),
  given: true,
};

$("subject").value = copy.subject;
$("body").value = copy.body;
$("cc").textContent = config.copyTo;
$("copied-address").textContent = config.copyTo;
$("copied-address").href = `mailto:${config.copyTo}`;
$("committee-count").textContent = copy.wholeCommittee(pool.length);

// The chooser: every party, then the party's members a letter can reach, the committee's first.
for (const party of parties(members)) $("party").append(new Option(party, party));

function fillMembers() {
  $("member").replaceChildren(
    ...ofParty(members, state.member.party, config.committee).map(
      (member) => new Option(onCommittee(member) ? copy.onCommitteeOption(member.name) : member.name, member.key),
    ),
  );
  $("party").value = state.member.party;
  $("member").value = state.member.key;
}

$("change").addEventListener("click", () => {
  const open = $("chooser").hidden;
  $("chooser").hidden = !open;
  $("change").setAttribute("aria-expanded", String(open));
  fillMembers();
});
$("party").addEventListener("change", () => {
  const inParty = ofParty(members, $("party").value, config.committee);
  const onIt = inParty.filter(onCommittee);
  state.member = pick(onIt.length > 0 ? onIt : inParty);
  state.given = false;
  render();
});
$("member").addEventListener("change", () => {
  state.member = reachable(members).find((member) => member.key === $("member").value);
  state.given = false;
  render();
});
for (const button of document.querySelectorAll("[data-mode]")) {
  button.addEventListener("click", () => {
    state.mode = button.dataset.mode;
    render();
  });
}
for (const id of ["name", "place", "subject", "body"]) $(id).addEventListener("input", render);

/** Copies `text`, and says whether it worked. */
async function copyOut(text) {
  try {
    await navigator.clipboard.writeText(text);
    $("copy-done").textContent = copy.copied;
  } catch {
    $("copy-done").textContent = copy.notCopied;
  }
}

function render() {
  const { mode, member } = state;
  const to = mode === "one" ? [member] : pool;
  const greeted = mode === "one" ? salutation(member) : copy.committeeSalutation;
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.setAttribute("aria-checked", String(button.dataset.mode === mode));
  }
  $("one").hidden = mode !== "one";
  $("committee").hidden = mode === "one";
  $("member-name").textContent = member.name;
  $("member-party").textContent = onCommittee(member) ? copy.onCommittee(member.party) : member.party;
  $("member-why").hidden = !state.given;
  if (!$("chooser").hidden) fillMembers();

  const name = $("name").value;
  const place = $("place").value;
  const subject = $("subject").value;
  const greeting = copy.greeting(greeted);
  $("greeting").textContent = greeting;
  $("sign-off").textContent = `${copy.signOff}\n${name.trim()}\n${place.trim()}`;
  $("to").textContent = to.map((each) => (mode === "one" ? `${each.name} <${each.email}>` : each.email)).join(", ");
  $("subject-shown").textContent = subject;

  const addresses = to.map((each) => each.email);
  const text = letterText({ greeting, body: $("body").value, signOff: copy.signOff, name, place });
  const link = mailto({ to: addresses, cc: config.copyTo, subject, body: text });
  const missing = !name.trim() || !place.trim() ? copy.fillIn : !subject.trim() || !$("body").value.trim() ? copy.emptyLetter : "";
  $("missing").textContent = missing;
  const open = $("open");
  if (missing) {
    open.removeAttribute("href");
    open.setAttribute("aria-disabled", "true");
  } else {
    open.href = link;
    open.removeAttribute("aria-disabled");
  }
  $("long").hidden = Boolean(missing) || link.length <= config.mailtoLimit;
  $("copy-addresses").onclick = () => copyOut(addresses.join(", "));
  $("copy-text").onclick = () => copyOut(`${subject}\n\n${text}`);
}

render();
