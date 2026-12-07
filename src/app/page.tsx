'use client'

import { useState } from 'react'
import PitchForm from '@/components/PitchForm'
import ProfileReview from '@/components/ProfileReview'
import PanelProgress from '@/components/PanelProgress'
import PanelResults from '@/components/PanelResults'
import { Antwoord, Card, Invoer, PANEL_GROOTTE, PanelEvent, Profile, Uitslag } from '@/lib/types'

type Stap = 'invoer' | 'profiel' | 'panel' | 'uitslag'

export default function Home() {
  const [stap, setStap] = useState<Stap>('invoer')
  const [invoer, setInvoer] = useState<Invoer | null>(null)
  const [profiel, setProfiel] = useState<Profile | null>(null)
  const [kaarten, setKaarten] = useState<Card[]>([])
  const [antwoorden, setAntwoorden] = useState<Antwoord[]>([])
  const [uitslag, setUitslag] = useState<{ uitslag: Uitslag; aanbevelingen: string[] } | null>(null)
  const [bezig, setBezig] = useState(false)
  const [fout, setFout] = useState<string | null>(null)

  const vraagProfiel = async (i: Invoer) => {
    setInvoer(i); setBezig(true); setFout(null)
    try {
      const res = await fetch('/api/profile', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(i),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Profiel maken mislukt')
      setProfiel(data.profiel); setStap('profiel')
    } catch (e) {
      setFout(e instanceof Error ? e.message : 'Profiel maken mislukt')
    } finally {
      setBezig(false)
    }
  }

  const startPanel = async (p: Profile) => {
    if (!invoer) return
    setProfiel(p); setKaarten([]); setAntwoorden([]); setUitslag(null); setFout(null)
    setStap('panel'); setBezig(true)
    try {
      const res = await fetch('/api/panel', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...invoer, profiel: p }),
      })
      if (!res.ok || !res.body) throw new Error('Panel starten mislukt')

      // NDJSON lezen: elke regel is één gebeurtenis.
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const regels = buffer.split('\n')
        buffer = regels.pop() ?? ''
        for (const regel of regels) {
          if (!regel.trim()) continue
          const e = JSON.parse(regel) as PanelEvent
          if (e.type === 'kaarten') setKaarten(e.kaarten)
          else if (e.type === 'antwoord') setAntwoorden((a) => [...a, e.antwoord])
          else if (e.type === 'uitslag') { setUitslag({ uitslag: e.uitslag, aanbevelingen: e.aanbevelingen }); setStap('uitslag') }
          else if (e.type === 'fout') throw new Error(e.bericht)
        }
      }
    } catch (e) {
      setFout(e instanceof Error ? e.message : 'Panel mislukt')
      setStap('profiel')
    } finally {
      setBezig(false)
    }
  }

  const nieuw = () => { setStap('invoer'); setInvoer(null); setProfiel(null); setUitslag(null) }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 shadow-lg">
        <div className="max-w-3xl mx-auto px-6 py-4">
          <h1 className="text-xl font-bold text-white">Klantpanel</h1>
          <p className="text-sm text-purple-100">Leg je pitch voor aan {PANEL_GROOTTE} gesimuleerde mensen die elk apart beslissen.</p>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {fout && <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3">{fout}</div>}

        {stap === 'invoer' && <PitchForm onSubmit={vraagProfiel} isLoading={bezig} start={invoer ?? undefined} />}

        {stap === 'profiel' && profiel && invoer && (
          <ProfileReview
            key={JSON.stringify(profiel)}
            profiel={profiel}
            isLoading={bezig}
            onAkkoord={startPanel}
            onOpnieuw={() => vraagProfiel(invoer)}
          />
        )}

        {stap === 'panel' && <PanelProgress kaarten={kaarten} antwoorden={antwoorden} />}

        {stap === 'uitslag' && uitslag && (
          <PanelResults
            uitslag={uitslag.uitslag}
            aanbevelingen={uitslag.aanbevelingen}
            antwoorden={[...antwoorden].sort((a, b) => a.card.id - b.card.id)}
            onNieuw={nieuw}
            onAnderePitch={() => setStap('invoer')}
          />
        )}
      </main>
    </div>
  )
}
