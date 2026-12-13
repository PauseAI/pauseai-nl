// DRAFT: every Dutch word here, as on the pages, is a draft for PauseAI Nederland to check and change.
// The words that change as someone fills in the letter. The rest are in the pages' HTML.
export const copy = {
  subject: "Een pauze op de ontwikkeling van de krachtigste AI",
  body: [
    "Ik schrijf u als inwoner van Nederland, omdat ik me zorgen maak over de snelle ontwikkeling van de krachtigste AI-systemen.",
    "Bedrijven bouwen steeds krachtigere systemen, terwijl niemand weet hoe die veilig te houden. Wetenschappers en de bedrijven zelf waarschuwen voor ernstige risico's.",
    "Ik vraag u om in de Kamer te pleiten voor een internationale pauze op de ontwikkeling van de krachtigste AI, totdat bewezen is dat die veilig kan, en om dit aan de orde te stellen in de commissie voor Digitale Zaken.",
    "Ik hoor graag wat u hiermee gaat doen.",
  ].join("\n\n"),
  greeting: (salutation) => `Geachte ${salutation},`,
  committeeSalutation: "leden van de vaste commissie voor Digitale Zaken",
  signOff: "Met vriendelijke groet,",
  onCommittee: (party) => `${party}, lid van de vaste commissie voor Digitale Zaken`,
  onCommitteeOption: (name) => `${name} (lid van de commissie)`,
  wholeCommittee: (count) => `Alle ${count} leden van de vaste commissie voor Digitale Zaken, in één e-mail.`,
  fillIn: "Vul eerst je naam en woonplaats in.",
  emptyLetter: "Je brief of het onderwerp is leeg.",
  copied: "Gekopieerd.",
  notCopied: "Kopiëren lukte niet. Selecteer de tekst hierboven en kopieer hem zelf.",
};
