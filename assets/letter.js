// The letter's logic, with no page in it, so node --test can check it (test/letter.test.js).

/** The members a letter can reach on `committee`: those on it with an address. */
export function committeePool(members, committee) {
  return members.filter((member) => member.email && member.committees.includes(committee));
}

/** Every member with an address. */
export function reachable(members) {
  return members.filter((member) => member.email);
}

/** One member of `pool` at random. `random` is in [0, 1), as Math.random's is. */
export function pick(pool, random = Math.random) {
  if (pool.length === 0) throw new Error("Nobody to write to");
  return pool[Math.floor(random() * pool.length)];
}

/** The parties, by short name, biggest first, then by name. */
export function parties(members) {
  const all = members.map((member) => member.party);
  const seats = (party) => all.filter((each) => each === party).length;
  return [...new Set(all)].sort((a, b) => seats(b) - seats(a) || a.localeCompare(b, "nl"));
}

/** A party's members a letter can reach, those on `committee` first. */
export function ofParty(members, party, committee) {
  const on = (member) => member.committees.includes(committee);
  return reachable(members)
    .filter((member) => member.party === party)
    .sort((a, b) => Number(on(b)) - Number(on(a)));
}

/**
 * How the letter addresses a member after "Geachte": "heer Van der Lee", "mevrouw De Groot", the prefix of the
 * surname capitalised, as it is without a first name; their full name where the Kamer gives no gender.
 */
export function salutation(member) {
  const surname = member.lastName.charAt(0).toUpperCase() + member.lastName.slice(1);
  if (member.gender === "m") return `heer ${surname}`;
  if (member.gender === "f") return `mevrouw ${surname}`;
  return member.name;
}

/** The letter as sent: the greeting, the body, then the sign-off, name and town, each a paragraph. */
export function letterText({ greeting, body, signOff, name, place }) {
  return [greeting, body.trim(), `${signOff}\n${name.trim()}\n${place.trim()}`].join("\n\n");
}

/**
 * The mailto: link that opens the email in the supporter's own email app: the addresses as they are, as the
 * Kamer's have nothing to encode, then the copy, subject and body, encoded, with CRLF line breaks (RFC 6068).
 */
export function mailto({ to, cc, subject, body }) {
  const encoded = (text) => encodeURIComponent(text.replace(/\r?\n/g, "\r\n"));
  return `mailto:${to.join(",")}?cc=${encoded(cc)}&subject=${encoded(subject)}&body=${encoded(body)}`;
}
