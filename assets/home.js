import { config } from "./config.js";

// The home page's links, from config.js.
for (const link of document.querySelectorAll("a[data-config]")) link.href = config[link.dataset.config];

// The next events from the Luma calendar. If they can't be had, the section stays hidden: the link to Luma
// is always on the page.
async function showEvents() {
  // Loaded here, not imported above, so that if it fails the links above still work.
  const { when } = await import("./events.js");
  const response = await fetch("/api/events");
  if (!response.ok) return;
  const { events } = await response.json();
  if (!Array.isArray(events)) return;
  const list = document.getElementById("event-list");
  for (const event of events) {
    const date = when(event.start);
    const item = document.createElement("li");
    const link = document.createElement(event.url ? "a" : "div");
    link.className = "event";
    if (event.url) link.href = event.url;
    const badge = document.createElement("span");
    badge.className = "event-date";
    badge.append(span("event-day", date.day), span("event-month", date.month));
    const text = document.createElement("span");
    text.className = "event-text";
    const details = [`${date.weekday} ${date.day} ${date.month}, ${date.time}`, event.city].filter(Boolean).join(" · ");
    text.append(span("event-name", event.name), span("event-when", details));
    link.append(badge, text);
    item.append(link);
    list.append(item);
  }
  document.getElementById("no-events").hidden = events.length > 0;
  document.getElementById("events").hidden = false;
}

function span(className, text) {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return element;
}

showEvents().catch(() => {});
