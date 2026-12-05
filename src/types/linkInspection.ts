import { z } from 'zod'
import { riskLevelSchema, warningSignSchema } from './analysis'

export const linkInspectionRequestSchema = z.object({
  url: z.string().trim().min(1, 'Paste a website address to inspect.').max(2048, 'The address is too long to inspect.'),
}).strict()

export const linkInspectionSchema = z.object({
  submitted_url: z.string().min(1).max(2048),
  hostname: z.string().min(1).max(253),
  protocol: z.enum(['http:', 'https:']),
  protocol_was_provided: z.boolean(),
  risk_score: z.number().int().min(0).max(100),
  risk_level: riskLevelSchema,
  summary: z.string().min(1).max(500),
  warning_signs: z.array(warningSignSchema).max(12),
  limitations: z.array(z.string().min(1).max(300)).max(5),
}).strict()

export type LinkInspection = z.infer<typeof linkInspectionSchema>
