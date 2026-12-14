// /api/events: PauseAI Nederland's next events on Luma, trimmed to what the home page shows.
// The page asks this site, not Luma, so the CSP stays 'self' and visitors' browsers never contact Luma.
// It uses Luma's public, keyless calendar endpoint, as pauseai.info does (no secrets here).
import { trimEvents } from "../../assets/events.js";

const CALENDAR = "cal-0dMbO8NmMCgRASa";
const LUMA = `https://api.lu.ma/calendar/get-items?calendar_api_id=${CALENDAR}&period=future&pagination_limit=20`;

export const config = { path: "/api/events" };

export default async function events() {
  try {
    const response = await fetch(LUMA, {
      // Luma throttles generic HTTP clients' user agents, so say who we are (as pauseai.info does).
      headers: { "User-Agent": "PauseAI-Nederland/1.0 (+https://pauseai.nl)", Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Luma answered ${response.status}`);
    const answer = await response.json();
    return Response.json(
      { events: trimEvents(answer) },
      {
        headers: {
          // Browsers keep it 5 minutes; Netlify's CDN 15, then serves the old list for up to an hour while it
          // asks Luma again, so a slow or failing Luma doesn't slow the page.
          "Cache-Control": "public, max-age=300",
          "Netlify-CDN-Cache-Control": "public, durable, s-maxage=900, stale-while-revalidate=3600",
        },
      },
    );
  } catch (error) {
    console.error("events:", error.message);
    // The page then shows only the link to the Luma calendar.
    return Response.json({ events: null }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
