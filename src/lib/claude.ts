import Anthropic from '@anthropic-ai/sdk'

export async function enhancePersonas(personas: string[]): Promise<any[]> {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || '',
  })

  const prompt = `You are an expert market researcher tasked with expanding basic persona information into detailed, conversation-ready profiles for a focus group simulation.

Given these basic personas:
${personas.map((p, i) => `${i + 1}. ${p}`).join('\n')}

Transform each into a rich profile including:
- Detailed background and demographics
- Communication style and vocabulary preferences
- Relevant experiences with similar products/campaigns
- Personality traits that affect their opinions
- Pain points and motivations
- Likely reactions to marketing messages

Return as JSON array:
[
  {
    "name": "string",
    "age": number,
    "background": "string",
    "communication_style": "string",
    "relevant_experience": "string",
    "personality_traits": ["trait1", "trait2"],
    "pain_points": ["point1", "point2"],
    "motivations": ["motivation1", "motivation2"],
    "speaking_voice": "brief description of how they talk"
  }
]

Make each persona distinctly different with unique perspectives and communication styles.`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-latest',
      max_tokens: 2000,
      temperature: 0.8,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const content = response.content[0]
    if (content.type === 'text') {
      // Extract JSON from the response
      const jsonMatch = content.text.match(/\[[\s\S]*\]/)
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0])
      }
    }

    throw new Error('Could not parse persona enhancement response')
  } catch (error) {
    console.error('Error enhancing personas:', error)
    throw error
  }
}

export async function generateDiscussion(personas: string[], campaign: string): Promise<string> {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY || '',
  })

  const prompt = `Je faciliteert een focus groep discussie. Je simuleert een realistische conversatie tussen meerdere persona's over een marketingcampagne.

PERSONA'S:
${personas.map((p, i) => `${i + 1}. ${p}`).join('\n')}

CAMPAGNE MATERIAAL:
${campaign}

MODERATOR RICHTLIJNEN:
- Begin met introducties en algemene reacties
- Stel vervolgvragen gebaseerd op antwoorden
- Moedig interactie tussen deelnemers aan
- Ga dieper in op interessante punten
- Houd discussie gefocust maar natuurlijk
- Eindig met samenvatting van belangrijkste inzichten

Genereer een realistische focus groep discussie met:
- Natuurlijke gespreksflow tussen persona's
- Onderscheidende stemmen voor elke deelnemer
- Moderator tussenkomsten en vervolgvragen
- Authentieke reacties op de campagne
- Wat meningsverschil en verschillende perspectieven
- 15-20 uitwisselingen totaal

Formatteer als:
MODERATOR: [bericht]
[PERSONA_NAAM]: [bericht]
[PERSONA_NAAM]: [bericht]
MODERATOR: [vervolgvraag]
...

Laat het voelen als echte mensen die een authentiek gesprek voeren over de campagne. Genereer de discussie volledig in het Nederlands.`

  try {
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-latest',
      max_tokens: 3000,
      temperature: 0.9,
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ]
    })

    const content = response.content[0]
    if (content.type === 'text') {
      return content.text
    }

    throw new Error('Could not generate discussion')
  } catch (error) {
    console.error('Error generating discussion:', error)
    throw error
  }
}