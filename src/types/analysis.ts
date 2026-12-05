import { z } from 'zod'

export const riskLevelSchema = z.enum(['LOW', 'MODERATE', 'HIGH', 'CRITICAL'])
export const warningSeveritySchema = z.enum(['LOW', 'MODERATE', 'HIGH', 'CRITICAL'])

export const warningSignSchema = z.object({
  evidence: z.string().min(1).max(400),
  reason: z.string().min(1).max(500),
  severity: warningSeveritySchema,
}).strict()

export const pressureSchema = z.object({
  urgency: z.number().int().min(0).max(100),
  fear: z.number().int().min(0).max(100),
  authority: z.number().int().min(0).max(100),
  secrecy: z.number().int().min(0).max(100),
  money_request: z.number().int().min(0).max(100),
}).strict()

export const analysisSchema = z.object({
  risk_score: z.number().int().min(0).max(100),
  risk_level: riskLevelSchema,
  scam_category: z.string().min(1).max(120),
  summary: z.string().min(1).max(1200),
  warning_signs: z.array(warningSignSchema).max(12),
  pressure: pressureSchema,
  recommended_actions: z.array(z.string().min(1).max(300)).max(10),
  confidence: z.enum(['LOW', 'MODERATE', 'HIGH']),
  limitations: z.array(z.string().min(1).max(400)).max(10),
  extracted_text: z.string().max(12000),
}).strict()

export type RiskLevel = z.infer<typeof riskLevelSchema>
export type WarningSeverity = z.infer<typeof warningSeveritySchema>
export type WarningSignData = z.infer<typeof warningSignSchema>
export type ScamAnalysis = z.infer<typeof analysisSchema>

export interface AnalysisRequest {
  text: string
  image?: {
    mimeType: 'image/png' | 'image/jpeg' | 'image/webp'
    data: string
  }
}
