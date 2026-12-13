# Where the members come from

`data/members.json` is the 150 members of the Tweede Kamer der Staten-Generaal as they were on 29 November 2026, from Zolm, by Ben Balde, who agreed to its use here.

Zolm built it from:

- **Tweede Kamer Open Data**, its OData v4 API at `https://gegevensmagazijn.tweedekamer.nl/OData/v4/2.0/`: the members holding a seat (`FractieZetelPersoon` with `TotEnMet eq null`), their names and parties (`Persoon`, `Fractie`), committees (`CommissieZetelVastPersoon`) and email addresses (`PersoonContactinformatie`). Open data, free to reuse with its source named: © Tweede Kamer der Staten-Generaal.
- **Wikidata**, for a member's key where it has one (CC0).

Only what a letter needs is kept: each member's key, name, surname, gender (for "heer" or "mevrouw"), party, committees and their address at the Kamer. One member who took their seat on 24 November 2026 has no published address yet, so the page can't write to them.
