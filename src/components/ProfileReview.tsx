'use client'

import { useState } from 'react'
import { PANEL_GROOTTE, Profile } from '@/lib/types'

export default function ProfileReview({ profiel, onAkkoord, onOpnieuw, isLoading }: {
  profiel: Profile
  onAkkoord: (p: Profile) => void
  onOpnieuw: () => void
  isLoading: boolean
}) {
  const [p, setP] = useState<Profile>(profiel)
  const [nieuwBezwaar, setNieuwBezwaar] = useState('')
  const som = p.segments.reduce((s, g) => s + g.aandeel, 0)

  const zetAandeel = (id: string, aandeel: number) =>
    setP({ ...p, segments: p.segments.map((g) => (g.id === id ? { ...g, aandeel } : g)) })
  const weg = (id: string) => setP({ ...p, segments: p.segments.filter((g) => g.id !== id) })
  const bezwaarWeg = (id: string) => setP({ ...p, bezwaren: p.bezwaren.filter((b) => b.id !== id) })
  const bezwaarErbij = () => {
    const tekst = nieuwBezwaar.trim()
    if (!tekst) return
    setP({ ...p, bezwaren: [...p.bezwaren, { id: `eigen-${Date.now()}`, tekst, bron: 'aanname' }] })
    setNieuwBezwaar('')
  }

  return (
    <div className="kaart space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900">2. Klopt dit klantprofiel?</h2>
        <p className="text-sm text-gray-600">
          Het profiel bepaalt de uitslag. Pas de aandelen aan en haal weg wat niet klopt voordat je {PANEL_GROOTTE} mensen laat beslissen.
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex justify-between items-baseline">
          <h3 className="font-semibold text-gray-900">Groepen</h3>
          <span className={`text-sm font-medium ${som === 100 ? 'text-green-700' : 'text-red-600'}`}>
            Totaal {som}%{som !== 100 && ' (wordt naar 100% omgerekend)'}
          </span>
        </div>
        {p.segments.map((g) => (
          <div key={g.id} className="border border-gray-200 rounded-lg p-4">
            <div className="flex justify-between gap-3">
              <div>
                <div className="font-medium text-gray-900">{g.naam}</div>
                <p className="text-sm text-gray-600">{g.beschrijving}</p>
                <p className="text-sm text-gray-500 mt-1"><span className="font-medium">Gedrag:</span> {g.gedrag}</p>
              </div>
              <button className="text-sm text-gray-400 hover:text-red-600" onClick={() => weg(g.id)} disabled={p.segments.length <= 1}>
                Verwijder
              </button>
            </div>
            <div className="flex items-center gap-3 mt-3">
              <input type="range" min={0} max={100} value={g.aandeel} className="flex-1"
                onChange={(e) => zetAandeel(g.id, Number(e.target.value))} />
              <span className="w-12 text-right text-sm font-medium">{g.aandeel}%</span>
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h3 className="font-semibold text-gray-900">Bezwaren</h3>
        <ul className="space-y-1">
          {p.bezwaren.map((b) => (
            <li key={b.id} className="flex justify-between gap-3 text-sm">
              <span>{b.tekst} <span className="text-xs text-gray-400">({b.bron})</span></span>
              <button className="text-gray-400 hover:text-red-600" onClick={() => bezwaarWeg(b.id)}>×</button>
            </li>
          ))}
        </ul>
        <div className="flex gap-2">
          <input className="veld flex-1" value={nieuwBezwaar} onChange={(e) => setNieuwBezwaar(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); bezwaarErbij() } }}
            placeholder="Bezwaar toevoegen" />
          <button className="knop-licht" onClick={bezwaarErbij}>Voeg toe</button>
        </div>
      </section>

      {p.prijsankers.length > 0 && (
        <section>
          <h3 className="font-semibold text-gray-900">Waarmee vergelijken ze?</h3>
          <p className="text-sm text-gray-600">{p.prijsankers.join(' · ')}</p>
        </section>
      )}

      <div className="flex gap-3">
        <button className="knop-licht" onClick={onOpnieuw} disabled={isLoading}>Opnieuw maken</button>
        <button className="knop flex-1" onClick={() => onAkkoord(p)} disabled={isLoading || som === 0}>
          Akkoord, start panel
        </button>
      </div>
    </div>
  )
}
