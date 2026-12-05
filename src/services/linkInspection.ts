import { linkInspectionRequestSchema, linkInspectionSchema, type LinkInspection } from '../types/linkInspection'

export class LinkInspectionError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LinkInspectionError'
  }
}

export async function inspectUrl(url: string): Promise<LinkInspection> {
  const input = linkInspectionRequestSchema.safeParse({ url })
  if (!input.success) throw new LinkInspectionError(input.error.issues[0]?.message ?? 'Enter a valid website address.')

  let response: Response
  try {
    response = await fetch('/api/inspect-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(input.data),
    })
  } catch {
    throw new LinkInspectionError('Could not connect to PAUSE. Check your connection and try again.')
  }

  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message = typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'object' && body.error !== null && 'message' in body.error && typeof body.error.message === 'string'
      ? body.error.message
      : 'This address could not be inspected. Check it and try again.'
    throw new LinkInspectionError(message)
  }

  if (typeof body !== 'object' || body === null || !('inspection' in body)) {
    throw new LinkInspectionError('PAUSE received an invalid inspection response. Please retry.')
  }
  const result = linkInspectionSchema.safeParse(body.inspection)
  if (!result.success) throw new LinkInspectionError('PAUSE could not validate the inspection. Please retry.')
  return result.data
}
