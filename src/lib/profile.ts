import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { FALLBACK, MODEL_DENKEN, getClient } from './anthropic'
import { ACTIES, Invoer, Profile, ProfileSchema } from './types'

export async function maakProfiel({ pitch, doelgroep, actie }: Invoer): Promise<Profile> {
  const prompt = `Je bent een ervaren marktonderzoeker in Nederland. Maak een klantprofiel voor een gesimuleerd panel.

DOELGROEP (zoals de opdrachtgever die omschrijft):
${doelgroep}

GEVRAAGDE ACTIE: ${ACTIES[actie]}

PITCH (zoals de ontvanger hem ziet):
${pitch}

Maak:
- 3 tot 5 groepen (segments) binnen deze doelgroep die verschillend op deze pitch zullen reageren. Geef per groep een korte naam, een aandeel in procenten (samen precies 100), een beschrijving en hun huidige gedrag: wat doen ze nu op dit vlak, wat zijn ze gewend te geven of te betalen.
- 5 tot 8 bezwaren die mensen uit deze doelgroep realistisch hebben tegen deze pitch. Zet bron op "aanname".
- 2 tot 4 prijsankers: waarmee vergelijken ze het bedrag of de moeite.

Wees realistisch, niet optimistisch. Gebruik korte, ids in kleine letters zonder spaties (bijv. "trouwe-donateur", "te-duur").
Schrijf alles in het Nederlands.`

  const response = await getClient().beta.messages.parse({
    model: MODEL_DENKEN,
    max_tokens: 16000,
    ...FALLBACK,
    output_config: { effort: 'medium', format: betaZodOutputFormat(ProfileSchema) },
    messages: [{ role: 'user', content: prompt }],
  })

  if (response.stop_reason === 'refusal' || !response.parsed_output) {
    throw new Error('Profiel kon niet gemaakt worden')
  }
  return normaliseerAandelen(response.parsed_output)
}

// Zorg dat de aandelen samen precies 100 zijn, ook als het model er een paar naast zit.
export function normaliseerAandelen(profiel: Profile): Profile {
  const som = profiel.segments.reduce((s, g) => s + Math.max(0, g.aandeel), 0)
  if (som === 0) return profiel
  const ruw = profiel.segments.map((g) => (Math.max(0, g.aandeel) / som) * 100)
  const afgerond = verdeel(ruw, 100)
  return {
    ...profiel,
    segments: profiel.segments.map((g, i) => ({ ...g, aandeel: afgerond[i] })),
  }
}

// Grootste-restmethode: verdeel `totaal` hele eenheden naar verhouding van `gewichten`.
export function verdeel(gewichten: number[], totaal: number): number[] {
  const som = gewichten.reduce((s, w) => s + w, 0)
  if (som <= 0) return gewichten.map(() => 0)
  const exact = gewichten.map((w) => (w / som) * totaal)
  const basis = exact.map(Math.floor)
  let rest = totaal - basis.reduce((s, n) => s + n, 0)
  const volgorde = exact
    .map((x, i) => ({ i, rest: x - Math.floor(x) }))
    .sort((a, b) => b.rest - a.rest)
  for (const { i } of volgorde) {
    if (rest <= 0) break
    basis[i]++
    rest--
  }
  return basis
}
