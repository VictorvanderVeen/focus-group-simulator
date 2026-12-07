import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod'
import { FALLBACK, MODEL_BESLISSEN, MODEL_DENKEN, getClient } from './anthropic'
import { verdeel } from './profile'
import {
  ACTIES, Antwoord, Card, CardsSchema, Decision, DecisionSchema, DuidingSchema,
  GELD_ACTIES, Invoer, Profile, Segment, Uitslag,
} from './types'

const RONDE = 10

// Stap 3: kaarten per groep, zodat groep en gedrag bij elkaar passen.
export async function maakKaarten(profiel: Profile, invoer: Invoer, grootte: number): Promise<Card[]> {
  const aantallen = verdeel(profiel.segments.map((s) => s.aandeel), grootte)
  const perGroep = await Promise.all(
    profiel.segments.map((seg, i) => (aantallen[i] > 0 ? kaartenVoorGroep(seg, aantallen[i], profiel, invoer) : [])),
  )
  let id = 1
  return perGroep.flatMap((kaarten, i) =>
    kaarten.map((k) => ({ ...k, id: id++, segment_id: profiel.segments[i].id })),
  )
}

async function kaartenVoorGroep(seg: Segment, aantal: number, profiel: Profile, invoer: Invoer) {
  const bezwaren = profiel.bezwaren.map((b) => `- ${b.id}: ${b.tekst}`).join('\n')
  const prompt = `Maak precies ${aantal} verschillende, realistische mensen uit Nederland voor een gesimuleerd panel.

Ze horen allemaal bij deze groep:
${seg.naam}: ${seg.beschrijving}
Gedrag: ${seg.gedrag}

Bredere doelgroep: ${invoer.doelgroep}

Mogelijke bezwaren (kies per persoon de ids die bij die persoon passen, 0 tot 3):
${bezwaren}

Geef per persoon: naam, leeftijd, situatie (werk, gezin, woonplaats), inkomen in grote lijnen, huidige gewoonte op dit vlak, en bezwaar_ids.
Maak ze echt verschillend binnen de groep: leeftijd, regio, inkomen, karakter. Geen stereotypen, geen gelukkige uitzonderingen.`

  const response = await getClient().beta.messages.parse({
    model: MODEL_DENKEN,
    max_tokens: 16000,
    ...FALLBACK,
    output_config: { effort: 'medium', format: betaZodOutputFormat(CardsSchema) },
    messages: [{ role: 'user', content: prompt }],
  })
  if (response.stop_reason === 'refusal' || !response.parsed_output) {
    throw new Error(`Kaarten voor groep ${seg.naam} konden niet gemaakt worden`)
  }
  return response.parsed_output.kaarten.slice(0, aantal)
}

// Stap 4: elke deelnemer beslist apart en ziet alleen de eigen kaart.
export async function beslis(card: Card, profiel: Profile, invoer: Invoer): Promise<Decision | null> {
  const bezwaren = profiel.bezwaren.map((b) => `- ${b.id}: ${b.tekst}`).join('\n')
  const geld = GELD_ACTIES.includes(invoer.actie)

  const system = `Je bent deze persoon, geen behulpzame assistent:
${card.naam}, ${card.leeftijd} jaar. ${card.situatie}
Inkomen: ${card.inkomen}
Gewoonte: ${card.gewoonte}

De meeste mensen zeggen nee tegen de meeste verzoeken die ze tegenkomen: ze hebben het druk, krijgen veel verzoeken en geven of kopen al ergens anders. Zeg alleen ja als het echt past bij wie je bent en wat je gewend bent.`

  const prompt = `Je krijgt dit voorgelegd. Er wordt je gevraagd: ${ACTIES[invoer.actie]}.

${invoer.pitch}

Beslis als jezelf: ja of nee.
- reden: in je eigen woorden, 1 of 2 zinnen, zoals je het tegen een vriend zou zeggen.
- bezwaar_id: je belangrijkste bezwaar uit deze lijst, of null als je ja zegt of geen van deze past:
${bezwaren}
- bezwaar_anders: als je bezwaar niet in de lijst staat, beschrijf het kort; anders null.
- zou_overhalen: wat zou je wél over de streep trekken (of: wat trok je over de streep)?
- max_bedrag: ${geld ? 'het hoogste bedrag in euro waarvoor je nog ja zou zeggen, 0 als je bij geen enkel bedrag meedoet' : 'null'}.`

  try {
    const response = await getClient().messages.parse({
      model: MODEL_BESLISSEN,
      max_tokens: 4000,
      system,
      output_config: { effort: 'low', format: zodOutputFormat(DecisionSchema) },
      messages: [{ role: 'user', content: prompt }],
    })
    if (response.stop_reason === 'refusal' || !response.parsed_output) return null
    const d = response.parsed_output
    if (!geld) d.max_bedrag = null
    return d
  } catch (error) {
    // De SDK probeert zelf al opnieuw; lukt het dan nog niet, dan telt deze deelnemer als "geen antwoord".
    console.error(`Beslissing mislukt voor kaart ${card.id}:`, error)
    return null
  }
}

// Rondes van 10 tegelijk; elk antwoord gaat meteen door naar `opAntwoord`.
export async function draaiPanel(
  kaarten: Card[], profiel: Profile, invoer: Invoer, opAntwoord: (a: Antwoord) => void,
): Promise<Antwoord[]> {
  const antwoorden: Antwoord[] = []
  for (let i = 0; i < kaarten.length; i += RONDE) {
    const ronde = kaarten.slice(i, i + RONDE)
    await Promise.all(
      ronde.map(async (card) => {
        const antwoord = { card, decision: await beslis(card, profiel, invoer) }
        antwoorden.push(antwoord)
        opAntwoord(antwoord)
      }),
    )
  }
  return antwoorden.sort((a, b) => a.card.id - b.card.id)
}

// Stap 5b: duiding alleen op basis van de getallen die al vastliggen.
export async function duid(uitslag: Uitslag, invoer: Invoer): Promise<string[]> {
  const prompt = `Hieronder staat de uitslag van een gesimuleerd panel van ${uitslag.totaal} mensen dat deze pitch kreeg (gevraagde actie: ${ACTIES[invoer.actie]}):

PITCH:
${invoer.pitch}

UITSLAG (JSON):
${JSON.stringify(uitslag, null, 2)}

Geef precies drie concrete aanbevelingen om de pitch te verbeteren. Baseer je ALLEEN op deze getallen en citaten; verzin geen nieuwe feiten of percentages. Noem bij elke aanbeveling op welk getal of citaat je hem baseert. Schrijf in het Nederlands, kort en direct.`

  try {
    const response = await getClient().beta.messages.parse({
      model: MODEL_DENKEN,
      max_tokens: 8000,
      ...FALLBACK,
      output_config: { effort: 'medium', format: betaZodOutputFormat(DuidingSchema) },
      messages: [{ role: 'user', content: prompt }],
    })
    return response.parsed_output?.aanbevelingen ?? []
  } catch (error) {
    console.error('Duiding mislukt:', error)
    return []
  }
}
