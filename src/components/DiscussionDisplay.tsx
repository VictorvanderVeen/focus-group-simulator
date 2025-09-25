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
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Focus Groep Discussie
        </h2>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Discussie genereren...</span>
        </div>
      </div>
    )
  }

  if (!discussion) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-6">
          Focus Groep Discussie
        </h2>
        <div className="text-center py-12 text-gray-500">
          <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2v-6a2 2 0 012-2h8z" />
          </svg>
          <p>Je focus groep discussie verschijnt hier</p>
          <p className="text-sm mt-2">Voeg persona's en campagne details toe om te beginnen</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Focus Group Discussion
        </h2>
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
          className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-md"
        >
          Transcript Downloaden
        </button>
      </div>

      <div className="space-y-4 max-h-96 overflow-y-auto">
        {formattedDiscussion.map((item, index) => (
          <div key={index} className={`flex gap-3 ${item.type === 'moderator' ? 'bg-blue-50 p-3 rounded-lg' : ''}`}>
            <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
              item.type === 'moderator' ? 'bg-blue-500' : 'bg-green-500'
            }`}></div>
            <div className="flex-1">
              {item.speaker && (
                <div className={`font-medium text-sm mb-1 ${
                  item.type === 'moderator' ? 'text-blue-700' : 'text-green-700'
                }`}>
                  {item.speaker}
                </div>
              )}
              <p className="text-gray-800 leading-relaxed">{item.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}