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
    <div className="min-h-screen bg-gray-50">
      {/* Hivebrite-Inspired Header */}
      <header className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-700 shadow-lg">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <h1 className="text-xl font-bold text-white">Focus Groep Simulator</h1>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <nav className="hidden md:flex items-center space-x-6 text-white text-sm">
                <span className="hover:text-purple-200 cursor-pointer">Home</span>
                <span className="hover:text-purple-200 cursor-pointer">Voorbeelden</span>
                <span className="hover:text-purple-200 cursor-pointer">Hulp</span>
              </nav>
              <div className="flex items-center space-x-2">
                <span className="bg-white bg-opacity-20 text-white px-3 py-1 rounded-full text-xs font-medium">v1.0</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content with Hivebrite-style Cards */}
      <div className="py-8">
        <div className="max-w-6xl mx-auto px-6">
          {/* Hero Section */}
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Professionele Focus Groepen in Minuten
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Genereer professionele focus groep discussies in minuten.
              Bespaar duizenden euro's aan marktonderzoek met AI-gestuurde insights.
            </p>

            {/* Benefits Row */}
            <div className="flex justify-center items-center space-x-8 text-sm text-gray-500 mb-8">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>10x sneller</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>90% goedkoper</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Claude Sonnet 4</span>
              </div>
            </div>
          </div>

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
    </div>
  )
}