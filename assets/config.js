// PauseAI Nederland's settings. Change these here; nothing else needs to change.
export const config = {
  siteName: "PauseAI Nederland",
  // Every letter's email copies this address in, so PauseAI Nederland sees what was sent.
  copyTo: "nl_org_committee@pauseai.info",
  luma: "https://luma.com/calendar/cal-0dMbO8NmMCgRASa",
  instagram: "https://www.instagram.com/pauseainederland/",
  global: "https://pauseai.info",
  // PauseAI's join form, shown in a frame on /doe-mee/ (see docs/ONBOARDING_EMBED.md in PauseAI/pauseai-website).
  // It has no Dutch yet, so it shows in English. source= names this site in the CRM's "Source page": this site
  // sends no referrer, so the form can't tell where it is otherwise. sentry=off keeps visitors' browsers from
  // reporting errors to Sentry.
  joinForm:
    "https://pauseai.info/embed/onboarding-form?country=Netherlands&languages=Dutch,English&bg=fff&source=pauseai.nl/doe-mee&sentry=off",
  // The committee whose members the letter goes to, by its name in members.json.
  committee: "Vaste commissie voor Digitale Zaken",
  // Above this many characters, some email apps (Outlook on Windows among them) may cut a mailto: link short,
  // so the page offers buttons to copy the addresses and the text as well.
  mailtoLimit: 1800,
};
