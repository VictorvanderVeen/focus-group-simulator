# Plan: van gesprekssimulatie naar panel van losse beslissers

Status: concept, 7-12-2026. Scope: punt 1 (elke deelnemer beslist apart) en punt 2 (klantprofiel eerst laten goedkeuren). Bronnenonderzoek, seed/A-B en eigen klantdata komen later, maar de opzet houdt er rekening mee.

## Waarom

Nu schrijft één aanroep een gesprek tussen 2 tot 6 persona's. Het model bedenkt dan zelf een geloofwaardige verdeling van meningen. Er komt een leesbaar transcript uit, maar geen getal. Na deze wijziging beslist elke deelnemer apart, en de uitslag is een optelling: "4 van de 20 doen mee, vooral groep X, 11 haken af op prijs."

## Nieuwe flow

```
1. Invoer          pitch (letterlijk) + doelgroep + gevraagde actie
      │
2. Profiel         Sonnet maakt groepen, aandelen en bezwaren  ──►  gebruiker past aan → "Akkoord"
      │
3. Kaarten         per groep N deelnemerskaarten (Sonnet)
      │
4. Beslissingen    1 Haiku-aanroep per kaart, rondes van 10, voortgang live in beeld
      │
5. Uitslag         optelling in code (geen LLM) + korte duiding door Sonnet
```

### 1. Invoer (vervangt het persona-formulier)
- **Pitch**: zoals de ontvanger hem ziet, zonder verkooppraat. Wordt letterlijk doorgegeven.
- **Doelgroep**: vrije tekst ("donateurs en niet-donateurs van 40+ in Nederland").
- **Gevraagde actie**: keuzelijst met *doneren eenmalig / periodiek doneren / petitie tekenen / aanmelden / kopen*. Daarmee kunnen goede doelen het gebruiken, niet alleen productverkopers.
- **Panelgrootte**: vast op 20 in deze fase (de kostenrem zit op de server).

### 2. Klantprofiel + akkoord
`POST /api/profile`, met Sonnet 5.5 en gestructureerde JSON-uitvoer:

```ts
type Profile = {
  segments: {
    id: string
    naam: string            // "Trouwe donateur", "Twijfelaar", "Scepticus"
    aandeel: number         // procent, samen 100
    beschrijving: string
    gedrag: string          // hoe ze nu geven of kopen, wat ze gewend zijn te betalen
  }[]
  bezwaren: { id: string; tekst: string; bron: 'aanname' }[]   // bron later ook 'onderzoek' | 'klantdata'
  prijsankers: string[]     // waarmee ze vergelijken
}
```

Scherm **ProfileReview**:
- de groepen als kaarten, met een aanpasbaar aandeel (schuifje; de totaalteller moet op 100 % uitkomen);
- groep verwijderen of toevoegen, bezwaar toevoegen of weghalen;
- knoppen **Opnieuw maken** en **Akkoord, start panel**.

Het veld `bron` staat er nu al in. Dan sluiten punt 3 en 5 later aan zonder dat het datamodel verandert.

### 3. Deelnemerskaarten
`POST /api/panel` (één streamende route voor stap 3 tot en met 5).
- De code verdeelt 20 plekken over de groepen volgens het aandeel (grootste-restmethode, zodat het precies 20 wordt).
- Per groep maakt één Sonnet-aanroep de kaarten: naam, leeftijd, situatie, inkomen in grote lijnen, huidige gewoonte en de bezwaren uit het profiel die bij deze persoon passen.
- De kaarten maakt Claude **per groep** en niet met willekeurige trekkingen. Zo krijg je niet de vreemde combinaties waar het artikel voor waarschuwt (theeliefhebbers die alleen bij de supermarkt kopen).
- De kaarten worden teruggestuurd naar de browser en in deze fase nog niet opgeslagen. Voor de seed (latere fase) gaan ze naar PocketBase.

### 4. Losse beslissingen
- Eén Haiku 5.5-aanroep per kaart. Die ziet alleen de eigen kaart, de pitch en de gevraagde actie, en geen andere deelnemers.
- Uitvoer als JSON:
  ```ts
  type Decision = {
    besluit: 'ja' | 'nee'
    reden: string                 // in de eigen stem, 1–2 zinnen
    bezwaar_id: string | null     // uit de profiellijst, of null
    bezwaar_anders: string | null
    zou_overhalen: string         // wat de deelnemer wél over de streep trekt
    max_bedrag: number | null     // bij geld-acties: tot welk bedrag nog ja
  }
  ```
- **Tegen de ja-neiging van modellen** staat in de systeemprompt: "Je bent deze persoon, geen behulpzame assistent. De meeste mensen zeggen nee tegen de meeste verzoeken die ze tegenkomen. Zeg alleen ja als het past bij wat op je kaart staat." Temperature blijft op de standaard.
- Er draaien steeds 10 tegelijk (`p-limit` of een eigen kleine pool). Elke beslissing gaat als NDJSON-regel naar de browser, zodat de gebruiker de rondes ziet vollopen.
- Als een aanroep mislukt, wordt die één keer opnieuw geprobeerd. Lukt dat niet, dan telt de deelnemer als "geen antwoord" en niet als nee.

### 5. Uitslag
Eerst rekenen in code, `lib/aggregate.ts`:
- totaal ja / nee / geen antwoord;
- per groep: ja van het totaal;
- bezwaren geteld, gesorteerd op hoe vaak ze genoemd zijn;
- prijs: de mediaan van `max_bedrag` en "de helft haakt af vanaf € X";
- de meest genoemde `zou_overhalen`-thema's.

Daarna doet één Sonnet-aanroep de duiding: drie aanbevelingen, **alleen** op basis van de getallen en citaten die erin gaan.

Scherm **PanelResults**: kopgetal, balkjes per groep, top-bezwaren, de prijsdrempel, vijf citaten (ja en nee door elkaar) en een vaste disclaimer: *"Dit zijn gesimuleerde mensen. Het laat zien wat jouw aannames over je doelgroep betekenen. De echte test blijft een wachtlijst of een eerste actie."*

## Bestanden

| Nieuw / wijzigen | Wat |
|---|---|
| `src/lib/anthropic.ts` | client + modelconstanten (`claude-sonnet-5-5`, `claude-haiku-5-5`) |
| `src/lib/types.ts` | `Profile`, `Card`, `Decision`, `PanelResult` |
| `src/lib/profile.ts` | profielprompt + JSON-schema |
| `src/lib/panel.ts` | verdeling over groepen, kaarten, beslissingen met concurrency |
| `src/lib/aggregate.ts` | optelling (puur, makkelijk te testen) |
| `src/app/api/profile/route.ts` | stap 2 |
| `src/app/api/panel/route.ts` | stap 3–5, streamend |
| `src/components/PitchForm.tsx` | vervangt `PersonaForm` |
| `src/components/ProfileReview.tsx` | nieuw |
| `src/components/PanelProgress.tsx` | rondes van 10, live |
| `src/components/PanelResults.tsx` | vervangt `DiscussionDisplay` |
| `src/app/page.tsx` | stappenmachine: invoer → profiel → panel → uitslag |
| weg | `generate-discussion`, `enhance-personas`, oude `claude.ts` |
| `package.json` | `@anthropic-ai/sdk` bijwerken (0.63 is oud, nodig voor gestructureerde uitvoer) |

De vormgeving (de paarse Hivebrite-stijl) blijft in deze stap staan. De huisstijl volgt pas bij het live zetten op de eigen site.

## Kostenrem (deze fase)
- Panelgrootte wordt op de server afgedwongen: maximaal 20.
- `max_tokens` laag per beslissing (± 400).
- Een run is dan ongeveer 1 profiel- en ± 4 kaartaanroepen op Sonnet, plus 20 kleine Haiku-aanroepen en 1 duiding. De exacte prijs reken ik na de eerste testrun uit op de echte tokentelling.

## Testen
1. `aggregate.ts` met een paar vaste beslissingen: kloppen de tellingen en de mediaan?
2. Een rooktest met een bekende pitch van een eigen campagne, bijvoorbeeld de collecteweek van Gehandicapte Kind. Zegt niet iedereen ja? Klinken de redenen als verschillende mensen?
3. Dezelfde pitch twee keer draaien. Hoeveel schommelt het ja-aantal? Als dat veel is, is dat meteen het argument voor de seed in de volgende fase.

## Bewust nog niet
- Bronnenonderzoek naar concurrenten met webzoeken (punt 3)
- Seed + dezelfde deelnemers voor pitch A/B (punt 4)
- Eigen klantdata als basis voor het profiel (punt 5)
- Hosting, e-mail als toegang, rate limiting, huisstijl (live zetten)

## Open beslispunten voor Victor
1. **Mag het profiel bewerkt worden, of alleen "akkoord / opnieuw"?** Advies: aandelen en bezwaren aanpasbaar. Dat is de belangrijkste knop voor de uitkomst.
2. **Moet het oude gesprek als optie blijven?** Advies: nee, weghalen. Citaten uit de losse beslissingen geven dezelfde menselijke toon.
