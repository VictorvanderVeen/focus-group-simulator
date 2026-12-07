import { Antwoord, Profile, Uitslag } from './types'

export function telOp(antwoorden: Antwoord[], profiel: Profile): Uitslag {
  const metBesluit = antwoorden.filter((a) => a.decision)
  const ja = metBesluit.filter((a) => a.decision!.besluit === 'ja').length

  const per_segment = profiel.segments.map((s) => {
    const inGroep = antwoorden.filter((a) => a.card.segment_id === s.id)
    return {
      segment_id: s.id,
      naam: s.naam,
      ja: inGroep.filter((a) => a.decision?.besluit === 'ja').length,
      totaal: inGroep.length,
    }
  })

  // Bezwaren tellen: ids uit het profiel en vrije "anders"-bezwaren apart.
  const teller = new Map<string, number>()
  for (const a of metBesluit) {
    const d = a.decision!
    if (d.besluit !== 'nee') continue
    const bekend = d.bezwaar_id && profiel.bezwaren.find((b) => b.id === d.bezwaar_id)
    const tekst = bekend ? bekend.tekst : d.bezwaar_anders ? `Anders: ${d.bezwaar_anders}` : null
    if (tekst) teller.set(tekst, (teller.get(tekst) ?? 0) + 1)
  }
  const bezwaren = [...teller.entries()]
    .map(([tekst, aantal]) => ({ tekst, aantal }))
    .sort((a, b) => b.aantal - a.aantal)

  const bedragen = metBesluit
    .map((a) => a.decision!.max_bedrag)
    .filter((b): b is number => typeof b === 'number')
  const prijs = bedragen.length ? prijsdrempel(bedragen) : null

  const segNaam = (id: string) => profiel.segments.find((s) => s.id === id)?.naam ?? id
  const jaCitaten = metBesluit.filter((a) => a.decision!.besluit === 'ja')
  const neeCitaten = metBesluit.filter((a) => a.decision!.besluit === 'nee')
  const citaten = [...jaCitaten.slice(0, 2), ...neeCitaten.slice(0, 5 - Math.min(2, jaCitaten.length))].map((a) => ({
    naam: a.card.naam,
    segment: segNaam(a.card.segment_id),
    besluit: a.decision!.besluit,
    reden: a.decision!.reden,
  }))

  return {
    totaal: antwoorden.length,
    ja,
    nee: metBesluit.length - ja,
    geen_antwoord: antwoorden.length - metBesluit.length,
    per_segment,
    bezwaren,
    prijs,
    citaten,
  }
}

// Mediaan van het hoogste bedrag waarvoor mensen nog meedoen.
// "Voor de helft is alles boven € X te duur": boven dat bedrag doet minder dan de helft nog mee.
export function prijsdrempel(bedragen: number[]) {
  const s = [...bedragen].sort((a, b) => a - b)
  const midden = Math.floor(s.length / 2)
  const mediaan = s.length % 2 ? s[midden] : (s[midden - 1] + s[midden]) / 2
  const helft = Math.ceil(s.length / 2)
  return {
    mediaan: Math.round(mediaan * 100) / 100,
    helft_te_duur_boven: s[helft - 1],
    aantal: s.length,
  }
}
