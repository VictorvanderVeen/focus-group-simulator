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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Card Header */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 px-6 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-1">
              Stel je Focus Groep samen
            </h2>
            <p className="text-sm text-gray-600">Voeg persona's toe en beschrijf je campagne</p>
          </div>
          <div className="bg-purple-100 p-2 rounded-lg">
            <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6">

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
          className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white py-3 px-6 rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed font-medium shadow-sm transition-all duration-200 flex items-center justify-center space-x-2"
        >
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Discussie Genereren...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <span>Start Focus Groep Discussie</span>
            </>
          )}
        </button>
      </form>
      </div>
    </div>
  )
}