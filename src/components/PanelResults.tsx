'use client'

import { Antwoord, Uitslag } from '@/lib/types'

const euro = (n: number) => `€ ${n.toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`

export default function PanelResults({ uitslag, aanbevelingen, antwoorden, onNieuw, onAnderePitch }: {
  uitslag: Uitslag
  aanbevelingen: string[]
  antwoorden: Antwoord[]
  onNieuw: () => void
  onAnderePitch: () => void
}) {
  const metBesluit = uitslag.ja + uitslag.nee

  return (
    <div className="space-y-6">
      <div className="kaart">
        <div className="text-5xl font-bold text-gray-900">{uitslag.ja} <span className="text-2xl font-medium text-gray-500">van de {uitslag.totaal} doen mee</span></div>
        {uitslag.geen_antwoord > 0 && (
          <p className="text-sm text-gray-500 mt-1">{uitslag.geen_antwoord} deelnemer(s) gaven geen antwoord en tellen niet mee.</p>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="kaart space-y-3">
          <h3 className="font-semibold text-gray-900">Per groep</h3>
          {uitslag.per_segment.map((s) => (
            <div key={s.segment_id}>
              <div className="flex justify-between text-sm"><span>{s.naam}</span><span className="font-medium">{s.ja} / {s.totaal}</span></div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500" style={{ width: `${s.totaal ? (s.ja / s.totaal) * 100 : 0}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="kaart space-y-3">
          <h3 className="font-semibold text-gray-900">Waarom niet</h3>
          {uitslag.bezwaren.length === 0 && <p className="text-sm text-gray-500">Geen bezwaren genoemd.</p>}
          {uitslag.bezwaren.slice(0, 6).map((b) => (
            <div key={b.tekst} className="flex justify-between gap-3 text-sm">
              <span>{b.tekst}</span><span className="font-medium whitespace-nowrap">{b.aantal}×</span>
            </div>
          ))}
          {uitslag.prijs && (
            <p className="text-sm border-t border-gray-100 pt-3">
              Voor de helft van het panel is alles boven <strong>{euro(uitslag.prijs.helft_te_duur_boven ?? 0)}</strong> te veel
              (mediaan {euro(uitslag.prijs.mediaan ?? 0)}, {uitslag.prijs.aantal} antwoorden).
            </p>
          )}
        </div>
      </div>

      {aanbevelingen.length > 0 && (
        <div className="kaart">
          <h3 className="font-semibold text-gray-900 mb-2">Drie aanbevelingen</h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm">{aanbevelingen.map((a, i) => <li key={i}>{a}</li>)}</ol>
        </div>
      )}

      <div className="kaart space-y-3">
        <h3 className="font-semibold text-gray-900">In hun eigen woorden</h3>
        {uitslag.citaten.map((c, i) => (
          <blockquote key={i} className="border-l-4 pl-3 text-sm" style={{ borderColor: c.besluit === 'ja' ? '#22c55e' : '#374151' }}>
            “{c.reden}”
            <div className="text-xs text-gray-500 mt-1">{c.naam}, {c.segment}, zei {c.besluit}</div>
          </blockquote>
        ))}
        <details className="text-sm">
          <summary className="cursor-pointer text-gray-600">Alle {metBesluit} antwoorden bekijken</summary>
          <ul className="mt-3 space-y-2">
            {antwoorden.map(({ card, decision }) => (
              <li key={card.id}>
                <strong>{card.naam}</strong> ({card.leeftijd}), {decision ? decision.besluit : 'geen antwoord'}
                {decision && <>: {decision.reden} <span className="text-gray-500">Zou overhalen: {decision.zou_overhalen}</span></>}
              </li>
            ))}
          </ul>
        </details>
      </div>

      <p className="text-xs text-gray-500">
        Dit zijn gesimuleerde mensen. Het laat zien wat jouw aannames over je doelgroep betekenen.
        De echte test blijft een wachtlijst of een eerste actie.
      </p>

      <div className="flex gap-3">
        <button className="knop-licht" onClick={onAnderePitch}>Pitch aanpassen</button>
        <button className="knop" onClick={onNieuw}>Nieuwe test</button>
      </div>
    </div>
  )
}
