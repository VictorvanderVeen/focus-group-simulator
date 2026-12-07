'use client'

import { Antwoord, Card, PANEL_GROOTTE } from '@/lib/types'

export default function PanelProgress({ kaarten, antwoorden }: { kaarten: Card[]; antwoorden: Antwoord[] }) {
  const klaar = new Map(antwoorden.map((a) => [a.card.id, a.decision?.besluit ?? 'geen']))
  const totaal = kaarten.length || PANEL_GROOTTE

  return (
    <div className="kaart space-y-4">
      <h2 className="text-xl font-semibold text-gray-900">3. Het panel beslist</h2>
      <p className="text-sm text-gray-600">
        {kaarten.length === 0
          ? 'Deelnemers worden samengesteld…'
          : `${antwoorden.length} van ${totaal} hebben besloten. Elke deelnemer beslist apart en ziet de anderen niet.`}
      </p>
      <div className="grid grid-cols-10 gap-2">
        {Array.from({ length: totaal }).map((_, i) => {
          const k = kaarten[i]
          const status = k ? klaar.get(k.id) : undefined
          const kleur = status === 'ja' ? 'bg-green-500' : status === 'nee' ? 'bg-gray-700' : status === 'geen' ? 'bg-yellow-400' : 'bg-gray-200 animate-pulse'
          return <div key={i} title={k?.naam} className={`aspect-square rounded-full ${kleur}`} />
        })}
      </div>
      {antwoorden.length === totaal && kaarten.length > 0 && (
        <p className="text-sm text-gray-500">Uitslag wordt opgeteld…</p>
      )}
    </div>
  )
}
