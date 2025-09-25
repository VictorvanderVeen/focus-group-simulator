'use client'

import { useState } from 'react'

interface PersonaFormProps {
  onGenerateDiscussion: (personas: string[], campaign: string) => void
  isLoading: boolean
}

export default function PersonaForm({ onGenerateDiscussion, isLoading }: PersonaFormProps) {
  const [personas, setPersonas] = useState(['', '', ''])
  const [campaign, setCampaign] = useState('')

  const addPersona = () => {
    if (personas.length < 6) {
      setPersonas([...personas, ''])
    }
  }

  const removePersona = (index: number) => {
    if (personas.length > 2) {
      setPersonas(personas.filter((_, i) => i !== index))
    }
  }

  const updatePersona = (index: number, value: string) => {
    const updated = [...personas]
    updated[index] = value
    setPersonas(updated)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const validPersonas = personas.filter(p => p.trim().length > 0)
    if (validPersonas.length < 2) {
      alert('Voeg minimaal 2 persona\'s toe')
      return
    }

    if (campaign.trim().length === 0) {
      alert('Voeg een campagne beschrijving toe')
      return
    }

    onGenerateDiscussion(validPersonas, campaign)
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">
        Focus Groep Instellen
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Personas Section */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Persona's ({personas.filter(p => p.trim()).length}/6)
          </label>
          <div className="space-y-3">
            {personas.map((persona, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={persona}
                  onChange={(e) => updatePersona(index, e.target.value)}
                  placeholder={`Persona ${index + 1}: bijv. Emma, 32, marketingmanager, houdt van duurzaamheid en kwaliteit`}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {personas.length > 2 && (
                  <button
                    type="button"
                    onClick={() => removePersona(index)}
                    className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-md"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>

          {personas.length < 6 && (
            <button
              type="button"
              onClick={addPersona}
              className="mt-2 text-sm text-blue-600 hover:text-blue-800"
            >
              + Voeg nog een persona toe
            </button>
          )}
        </div>

        {/* Campaign Section */}
        <div>
          <label htmlFor="campaign" className="block text-sm font-medium text-gray-700 mb-2">
            Campagne Beschrijving
          </label>
          <textarea
            id="campaign"
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            placeholder="Beschrijf je marketingcampagne, advertentie of product. Voeg belangrijke boodschappen, doelgroep en waar je feedback op wilt toe..."
            rows={6}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-3 px-6 rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          {isLoading ? 'Discussie Genereren...' : 'Start Focus Groep Discussie'}
        </button>
      </form>
    </div>
  )
}