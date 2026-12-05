import { analysisSchema, type AnalysisRequest, type ScamAnalysis } from '../types/analysis'
import { validateAnalysisInput } from '../utils/validation'
import { classifyRisk } from '../utils/riskClassification'

export class AnalysisRequestError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AnalysisRequestError'
  }
}

export async function analyseContent(input: AnalysisRequest): Promise<ScamAnalysis> {
  const validationMessage = validateAnalysisInput(input)
  if (validationMessage) throw new AnalysisRequestError(validationMessage)

  let response: Response
  try {
    response = await fetch('/api/analyse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify(input),
    })
  } catch {
    throw new AnalysisRequestError('Could not connect to PAUSE. Check your connection and try again.')
  }

  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const message = typeof body === 'object' && body !== null && 'error' in body &&
      typeof body.error === 'object' && body.error !== null && 'message' in body.error &&
      typeof body.error.message === 'string'
      ? body.error.message
      : 'Analysis could not be completed. Please try again.'
    throw new AnalysisRequestError(message)
  }

  if (typeof body !== 'object' || body === null || !('analysis' in body)) {
    throw new AnalysisRequestError('PAUSE received an invalid analysis response. Please retry.')
  }

  const result = analysisSchema.safeParse(body.analysis)
  if (!result.success || classifyRisk(result.data.risk_score) !== result.data.risk_level) {
    throw new AnalysisRequestError('PAUSE could not validate the analysis. Please retry.')
  }
  return result.data
}

export function encodeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new AnalysisRequestError('The screenshot could not be read. Choose it again.'))
    reader.onload = () => {
      const value = reader.result
      if (typeof value !== 'string') {
        reject(new AnalysisRequestError('The screenshot could not be read. Choose it again.'))
        return
      }
      resolve(value.slice(value.indexOf(',') + 1))
    }
    reader.readAsDataURL(file)
  })
}
