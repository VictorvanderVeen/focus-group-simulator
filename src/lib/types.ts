import { z } from 'zod'

export const ACTIES = {
  doneren_eenmalig: 'eenmalig doneren',
  doneren_periodiek: 'periodiek doneren',
  petitie: 'de petitie tekenen',
  aanmelden: 'zich aanmelden',
  kopen: 'kopen',
} as const
export type Actie = keyof typeof ACTIES
export const GELD_ACTIES: Actie[] = ['doneren_eenmalig', 'doneren_periodiek', 'kopen']

export const PANEL_GROOTTE = 20

export const SegmentSchema = z.object({
  id: z.string(),
  naam: z.string(),
  aandeel: z.number(),
  beschrijving: z.string(),
  gedrag: z.string(),
})

export const BezwaarSchema = z.object({
  id: z.string(),
  tekst: z.string(),
  bron: z.enum(['aanname', 'onderzoek', 'klantdata']),
})

export const ProfileSchema = z.object({
  segments: z.array(SegmentSchema),
  bezwaren: z.array(BezwaarSchema),
  prijsankers: z.array(z.string()),
})

export const CardSchema = z.object({
  naam: z.string(),
  leeftijd: z.number(),
  situatie: z.string(),
  inkomen: z.string(),
  gewoonte: z.string(),
  bezwaar_ids: z.array(z.string()),
})

export const CardsSchema = z.object({ kaarten: z.array(CardSchema) })

export const DecisionSchema = z.object({
  besluit: z.enum(['ja', 'nee']),
  reden: z.string(),
  bezwaar_id: z.string().nullable(),
  bezwaar_anders: z.string().nullable(),
  zou_overhalen: z.string(),
  max_bedrag: z.number().nullable(),
})

export const DuidingSchema = z.object({ aanbevelingen: z.array(z.string()) })

export type Segment = z.infer<typeof SegmentSchema>
export type Bezwaar = z.infer<typeof BezwaarSchema>
export type Profile = z.infer<typeof ProfileSchema>
export type Card = z.infer<typeof CardSchema> & { id: number; segment_id: string }
export type Decision = z.infer<typeof DecisionSchema>
export type Antwoord = { card: Card; decision: Decision | null }

export type Invoer = { pitch: string; doelgroep: string; actie: Actie }

export type Uitslag = {
  totaal: number
  ja: number
  nee: number
  geen_antwoord: number
  per_segment: { segment_id: string; naam: string; ja: number; totaal: number }[]
  bezwaren: { tekst: string; aantal: number }[]
  prijs: { mediaan: number | null; helft_te_duur_boven: number | null; aantal: number } | null
  citaten: { naam: string; segment: string; besluit: 'ja' | 'nee'; reden: string }[]
}

// Regels die de server naar de browser streamt (NDJSON)
export type PanelEvent =
  | { type: 'kaarten'; kaarten: Card[] }
  | { type: 'antwoord'; antwoord: Antwoord }
  | { type: 'uitslag'; uitslag: Uitslag; aanbevelingen: string[] }
  | { type: 'fout'; bericht: string }
