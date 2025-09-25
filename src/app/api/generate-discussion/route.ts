import { NextRequest, NextResponse } from 'next/server'
import { generateDiscussion } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const { personas, campaign } = await request.json()

    if (!personas || !Array.isArray(personas) || personas.length < 2) {
      return NextResponse.json(
        { error: 'At least 2 personas are required' },
        { status: 400 }
      )
    }

    if (!campaign || typeof campaign !== 'string' || campaign.trim().length === 0) {
      return NextResponse.json(
        { error: 'Campaign description is required' },
        { status: 400 }
      )
    }

    const discussion = await generateDiscussion(personas, campaign)

    return NextResponse.json({ discussion })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Failed to generate discussion' },
      { status: 500 }
    )
  }
}