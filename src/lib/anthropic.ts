import Anthropic from '@anthropic-ai/sdk'
import type { AnthropicBeta } from '@anthropic-ai/sdk/resources/beta/beta'

// Sonnet voor denkwerk (profiel, kaarten, duiding), Haiku voor de vele losse beslissingen.
export const MODEL_DENKEN = 'claude-sonnet-5-5'
export const MODEL_BESLISSEN = 'claude-haiku-5-5'

// Bij een weigering van Sonnet laat de API het verzoek automatisch op een ander model opnieuw draaien.
export const FALLBACK: { betas: AnthropicBeta[]; fallbacks: 'default' } = {
  betas: ['server-side-fallback-2026-07-01'],
  fallbacks: 'default',
}

let client: Anthropic | null = null
export function getClient() {
  if (!client) client = new Anthropic()
  return client
}
