import type { AnalysisRequest } from '../types/analysis'

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024
export const MAX_TEXT_LENGTH = 12_000
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export function validateImage(file: File): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type as (typeof ACCEPTED_IMAGE_TYPES)[number])) {
    return 'Choose a JPG, PNG, or WebP image.'
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'The image must be 2 MiB or smaller.'
  }
  return null
}

export function validateAnalysisInput(input: AnalysisRequest): string | null {
  if (input.text.length > MAX_TEXT_LENGTH) {
    return `Keep the message under ${MAX_TEXT_LENGTH.toLocaleString()} characters.`
  }
  if (!input.text.trim() && !input.image) {
    return 'Paste a message, enter a link, or upload a screenshot to continue.'
  }
  return null
}
