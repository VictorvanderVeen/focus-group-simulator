'use client'

import { useState } from 'react'
import PersonaForm from '@/components/PersonaForm'
import DiscussionDisplay from '@/components/DiscussionDisplay'

export default function Home() {
  const [discussion, setDiscussion] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const handleGenerateDiscussion = async (personas: string[], campaign: string) => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/generate-discussion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ personas, campaign }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate discussion')
      }

      const data = await response.json()
      setDiscussion(data.discussion)
    } catch (error) {
      console.error('Error generating discussion:', error)
      alert('Discussie genereren mislukt. Probeer het opnieuw.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Focus Groep Simulator
          </h1>
          <p className="text-lg text-gray-600">
            Genereer realistische AI-gestuurde focus groep discussies voor je marketingcampagnes
          </p>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          <div>
            <PersonaForm
              onGenerateDiscussion={handleGenerateDiscussion}
              isLoading={isLoading}
            />
          </div>

          <div>
            <DiscussionDisplay
              discussion={discussion}
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  )
}