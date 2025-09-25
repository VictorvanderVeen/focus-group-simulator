'use client'

interface DiscussionDisplayProps {
  discussion: string
  isLoading: boolean
}

export default function DiscussionDisplay({ discussion, isLoading }: DiscussionDisplayProps) {
  const formatDiscussion = (text: string) => {
    if (!text) return []

    const lines = text.split('\n').filter(line => line.trim())
    return lines.map(line => {
      const moderatorMatch = line.match(/^MODERATOR:\s*(.+)/)
      const personaMatch = line.match(/^([A-Z_]+):\s*(.+)/)

      if (moderatorMatch) {
        return {
          type: 'moderator',
          speaker: 'Moderator',
          message: moderatorMatch[1]
        }
      } else if (personaMatch) {
        return {
          type: 'persona',
          speaker: personaMatch[1].replace(/_/g, ' '),
          message: personaMatch[2]
        }
      } else {
        return {
          type: 'other',
          speaker: '',
          message: line
        }
      }
    })
  }

  const formattedDiscussion = formatDiscussion(discussion)

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Focus Groep Discussie</h2>
              <p className="text-sm text-gray-600">AI genereert je discussie...</p>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
            <span className="ml-3 text-gray-600">Discussie genereren...</span>
          </div>
        </div>
      </div>
    )
  }

  if (!discussion) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-100">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Focus Groep Discussie</h2>
              <p className="text-sm text-gray-600">Wacht op je eerste discussie</p>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="text-center py-12 text-gray-500">
            <div className="bg-gray-50 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z" />
              </svg>
            </div>
            <p className="text-lg font-medium text-gray-600 mb-2">Je focus groep discussie verschijnt hier</p>
            <p className="text-sm text-gray-500">Voeg persona's en campagne details toe om te beginnen</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Card Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-2 rounded-lg">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Focus Groep Discussie</h2>
              <p className="text-sm text-gray-600">Live transcript van je AI discussie</p>
            </div>
          </div>
          <button
            onClick={() => {
              const element = document.createElement('a')
              const file = new Blob([discussion], { type: 'text/plain' })
              element.href = URL.createObjectURL(file)
              element.download = 'focus-group-discussion.txt'
              document.body.appendChild(element)
              element.click()
              document.body.removeChild(element)
            }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 text-sm font-medium shadow-sm flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {formattedDiscussion.map((item, index) => (
            <div key={index} className={`flex gap-4 ${item.type === 'moderator' ? 'bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500' : 'bg-gray-50 p-4 rounded-lg border-l-4 border-purple-500'}`}>
              <div className={`flex-shrink-0 w-3 h-3 rounded-full mt-1.5 ${
                item.type === 'moderator' ? 'bg-blue-500' : 'bg-purple-500'
              }`}></div>
              <div className="flex-1">
                {item.speaker && (
                  <div className={`font-semibold text-sm mb-2 ${
                    item.type === 'moderator' ? 'text-blue-700' : 'text-purple-700'
                  }`}>
                    {item.speaker}
                  </div>
                )}
                <p className="text-gray-800 leading-relaxed text-sm">{item.message}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}