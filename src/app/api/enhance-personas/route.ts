import { NextRequest, NextResponse } from 'next/server'
import { enhancePersonas } from '@/lib/claude'

export async function POST(request: NextRequest) {
  try {
    const { personas } = await request.json()

    if (!personas || !Array.isArray(personas) || personas.length === 0) {
      return NextResponse.json(
        { error: 'Personas array is required' },
        { status: 400 }
      )
    }

    const enhancedPersonas = await enhancePersonas(personas)

    return NextResponse.json({ personas: enhancedPersonas })
  } catch (error) {
    console.error('API Error:', error)
    return NextResponse.json(
      { error: 'Failed to enhance personas' },
      { status: 500 }
    )
  }
}