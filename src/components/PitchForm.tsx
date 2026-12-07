'use client'

import { useState } from 'react'
import { ACTIES, Actie, Invoer } from '@/lib/types'

export default function PitchForm({ onSubmit, isLoading, start }: {
  onSubmit: (invoer: Invoer) => void
  isLoading: boolean
  start?: Invoer
}) {
  const [pitch, setPitch] = useState(start?.pitch ?? '')
  const [doelgroep, setDoelgroep] = useState(start?.doelgroep ?? '')
  const [actie, setActie] = useState<Actie>(start?.actie ?? 'doneren_eenmalig')

  const klaar = pitch.trim().length > 0 && doelgroep.trim().length > 0

  return (
    <form
      className="kaart space-y-5"
      onSubmit={(e) => { e.preventDefault(); if (klaar) onSubmit({ pitch, doelgroep, actie }) }}
    >
      <div>
        <h2 className="text-xl font-semibold text-gray-900">1. Wat leg je voor?</h2>
        <p className="text-sm text-gray-600">Schrijf je pitch zoals de ontvanger hem ziet, zonder verkooppraat.</p>
      </div>

      <label className="block">
        <span className="label">Pitch</span>
        <textarea className="veld h-40" value={pitch} onChange={(e) => setPitch(e.target.value)}
          placeholder="Wat het is, wat je vraagt, welk bedrag, hoe je meedoet." />
      </label>

      <label className="block">
        <span className="label">Doelgroep</span>
        <textarea className="veld h-20" value={doelgroep} onChange={(e) => setDoelgroep(e.target.value)}
          placeholder="Bijv. Nederlanders van 40+, zowel bestaande donateurs als mensen die nog nooit gaven." />
      </label>

      <label className="block">
        <span className="label">Gevraagde actie</span>
        <select className="veld" value={actie} onChange={(e) => setActie(e.target.value as Actie)}>
          {Object.entries(ACTIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>

      <button type="submit" disabled={!klaar || isLoading} className="knop w-full">
        {isLoading ? 'Klantprofiel maken…' : 'Maak klantprofiel'}
      </button>
    </form>
  )
}
