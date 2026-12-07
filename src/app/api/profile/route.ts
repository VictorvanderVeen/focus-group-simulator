import { NextRequest, NextResponse } from 'next/server'
import { maakProfiel } from '@/lib/profile'
import { ACTIES, Actie } from '@/lib/types'

export async function POST(request: NextRequest) {
  const { pitch, doelgroep, actie } = await request.json()

  if (typeof pitch !== 'string' || !pitch.trim() || typeof doelgroep !== 'string' || !doelgroep.trim()) {
    return NextResponse.json({ error: 'Pitch en doelgroep zijn verplicht' }, { status: 400 })
  }
  if (!(actie in ACTIES)) {
    return NextResponse.json({ error: 'Onbekende actie' }, { status: 400 })
  }

  try {
    const profiel = await maakProfiel({ pitch, doelgroep, actie: actie as Actie })
    return NextResponse.json({ profiel })
  } catch (error) {
    console.error('Profiel-fout:', error)
    return NextResponse.json({ error: 'Profiel maken mislukt' }, { status: 500 })
  }
}
