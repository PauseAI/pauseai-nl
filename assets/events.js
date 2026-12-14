// The home page's upcoming events, from PauseAI Nederland's Luma calendar. No page in it, so it can be tested:
// the Netlify Function (netlify/functions/events.mjs) trims Luma's answer with trimEvents, and the page
// (home.js) writes the dates with when.

const LUMA_EVENT = "https://luma.com/";

/**
 * The next `limit` events from Luma's /calendar/get-items answer, each as
 * { name, start, end, city, url }, soonest first. Events without a name or start are left out.
 */
export function trimEvents(answer, { limit = 5, now = new Date() } = {}) {
  const entries = Array.isArray(answer?.entries) ? answer.entries : [];
  return entries
    .map((entry) => entry?.event)
    .filter((event) => event?.name && event?.start_at && !Number.isNaN(Date.parse(event.start_at)))
    .filter((event) => Date.parse(event.end_at ?? event.start_at) >= now.getTime())
    .sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at))
    .slice(0, limit)
    .map((event) => ({
      name: event.name,
      start: new Date(event.start_at).toISOString(),
      end: event.end_at ? new Date(event.end_at).toISOString() : null,
      city: place(event),
      url: eventUrl(event.url),
    }));
}

/**
 * Where an event is: its city, by its Dutch name where Luma has one ("Den Haag", not "The Hague"), or "Online"
 * for an event with no address that isn't in person (Luma's location_type is then "meet", "zoom", "online"...),
 * or nothing.
 */
function place(event) {
  const address = event.geo_address_info;
  const city = address?.localized?.nl?.city || address?.city;
  if (city) return city;
  if (event.location_type && event.location_type !== "offline") return "Online";
  return null;
}

/** Luma gives an event's address as a slug ("abc123"), or now and then in full. */
function eventUrl(url) {
  if (typeof url !== "string" || url === "") return null;
  if (url.startsWith("https://")) return url;
  return LUMA_EVENT + encodeURIComponent(url);
}

const inAmsterdam = (options) => new Intl.DateTimeFormat("nl-NL", { timeZone: "Europe/Amsterdam", ...options });
const weekday = inAmsterdam({ weekday: "short" });
const day = inAmsterdam({ day: "numeric" });
const month = inAmsterdam({ month: "short" });
const time = inAmsterdam({ hour: "2-digit", minute: "2-digit" });

/** An event's start, in Dutch and Amsterdam time: { weekday: "za", day: "20", month: "dec", time: "14:00" }. */
export function when(start) {
  const date = new Date(start);
  return {
    weekday: weekday.format(date).replace(".", ""),
    day: day.format(date),
    month: month.format(date).replace(".", ""),
    time: time.format(date),
  };
}
