import { NextRequest } from 'next/server'
import { telOp } from '@/lib/aggregate'
import { draaiPanel, duid, maakKaarten } from '@/lib/panel'
import { normaliseerAandelen } from '@/lib/profile'
import { ACTIES, Actie, PANEL_GROOTTE, PanelEvent, ProfileSchema } from '@/lib/types'

export const maxDuration = 300

export async function POST(request: NextRequest) {
  const body = await request.json()
  const geldig = ProfileSchema.safeParse(body.profiel)
  if (!geldig.success || typeof body.pitch !== 'string' || !body.pitch.trim() || !(body.actie in ACTIES)) {
    return Response.json({ error: 'Ongeldige invoer' }, { status: 400 })
  }
  if (geldig.data.segments.length === 0) {
    return Response.json({ error: 'Profiel heeft geen groepen' }, { status: 400 })
  }

  const profiel = normaliseerAandelen(geldig.data)
  const invoer = { pitch: body.pitch, doelgroep: String(body.doelgroep ?? ''), actie: body.actie as Actie }
  // Kostenrem: panelgrootte wordt hier vastgezet, wat de browser ook stuurt.
  const grootte = PANEL_GROOTTE

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      const stuur = (e: PanelEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + '\n'))
      try {
        const kaarten = await maakKaarten(profiel, invoer, grootte)
        stuur({ type: 'kaarten', kaarten })
        const antwoorden = await draaiPanel(kaarten, profiel, invoer, (antwoord) => stuur({ type: 'antwoord', antwoord }))
        const uitslag = telOp(antwoorden, profiel)
        const aanbevelingen = await duid(uitslag, invoer)
        stuur({ type: 'uitslag', uitslag, aanbevelingen })
      } catch (error) {
        console.error('Panel-fout:', error)
        stuur({ type: 'fout', bericht: error instanceof Error ? error.message : 'Panel mislukt' })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8' } })
}
