// PauseAI Nederland's settings. Change these here; nothing else needs to change.
export const config = {
  siteName: "PauseAI Nederland",
  // Every letter's email copies this address in, so PauseAI Nederland sees what was sent.
  copyTo: "nl_org_committee@pauseai.info",
  luma: "https://luma.com/calendar/cal-0dMbO8NmMCgRASa",
  // The same calendar's upcoming events, embedded on the home page (Luma's embed, light theme). If you change
  // its host, change frame-src in _headers to match.
  lumaEmbed: "https://luma.com/embed/calendar/cal-0dMbO8NmMCgRASa/events?lt=light",
  instagram: "https://www.instagram.com/pauseainederland/",
  global: "https://pauseai.info",
  // The committee whose members the letter goes to, by its name in members.json.
  committee: "Vaste commissie voor Digitale Zaken",
  // Above this many characters, some email apps (Outlook on Windows among them) may cut a mailto: link short,
  // so the page offers buttons to copy the addresses and the text as well.
  mailtoLimit: 1800,
};
