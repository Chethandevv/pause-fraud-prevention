import { z } from 'zod'
import { classifyRisk } from '../../src/utils/riskClassification'
import { linkInspectionRequestSchema, type LinkInspection } from '../../src/types/linkInspection'

const MAX_REQUEST_BYTES = 8 * 1024

export const config = {
  path: '/api/inspect-url',
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ['ip'] },
}

const shorteners = new Set(['bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'rb.gy', 'cutt.ly', 'shorturl.at', 'goo.su', 'ow.ly', 'rebrand.ly'])
const suspiciousTlds = new Set(['xyz', 'top', 'click', 'loan', 'work', 'zip', 'mov', 'cam', 'cfd', 'rest', 'gq', 'tk', 'ml', 'ga'])
const multiPartSuffixes = new Set(['co.in', 'com.in', 'net.in', 'org.in', 'co.uk', 'com.au', 'co.nz', 'com.sg', 'com.br', 'co.za', 'com.mx', 'co.jp'])
const brands = [
  { tokens: ['sbi', 'onlinesbi'], domains: ['sbi.co.in', 'onlinesbi.sbi'] },
  { tokens: ['hdfc', 'hdfcbank'], domains: ['hdfcbank.com'] },
  { tokens: ['icici'], domains: ['icicibank.com'] },
  { tokens: ['axisbank', 'axis'], domains: ['axisbank.com'] },
  { tokens: ['kotak'], domains: ['kotak.com'] },
  { tokens: ['paytm'], domains: ['paytm.com'] },
  { tokens: ['phonepe'], domains: ['phonepe.com'] },
  { tokens: ['google'], domains: ['google.com', 'google.co.in'] },
  { tokens: ['apple'], domains: ['apple.com'] },
  { tokens: ['amazon'], domains: ['amazon.in', 'amazon.com'] },
  { tokens: ['microsoft'], domains: ['microsoft.com'] },
  { tokens: ['netflix'], domains: ['netflix.com'] },
  { tokens: ['dhl'], domains: ['dhl.com'] },
  { tokens: ['fedex'], domains: ['fedex.com'] },
]
const limitations = [
  'PAUSE did not open or fetch this address.',
  'This is a structural pattern check only. No reputation or threat-intelligence lookup was performed.',
  'A low score does not mean the destination is safe. Verify it independently.',
]

class UrlInputError extends Error {
  constructor(readonly code: 'INVALID_URL' | 'UNSUPPORTED_PROTOCOL') { super(code) }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
}

function editDistance(left: string, right: string): number {
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index)
  for (let i = 1; i <= left.length; i += 1) {
    let diagonal = previous[0]
    previous[0] = i
    for (let j = 1; j <= right.length; j += 1) {
      const above = previous[j]
      previous[j] = Math.min(previous[j] + 1, previous[j - 1] + 1, diagonal + Number(left[i - 1] !== right[j - 1]))
      diagonal = above
    }
  }
  return previous[right.length]
}

function isIpHost(hostname: string): boolean {
  if (hostname.includes(':')) return true
  const octets = hostname.split('.')
  return octets.length === 4 && octets.every((octet) => /^\d{1,3}$/.test(octet) && Number(octet) <= 255)
}

function rawHostFrom(value: string): string {
  const authority = value.replace(/^https?:\/\//i, '').split(/[/?#]/, 1)[0] ?? ''
  const withoutCredentials = authority.split('@').at(-1) ?? authority
  if (withoutCredentials.startsWith('[')) return withoutCredentials.split(']')[0] + ']'
  return withoutCredentials.replace(/:\d+$/, '')
}

function exactToken(value: string, token: string): string {
  const start = value.toLowerCase().indexOf(token.toLowerCase())
  return start >= 0 ? value.slice(start, start + token.length) : value
}

function analyzeUrl(value: string): LinkInspection {
  const submitted = value.trim()
  const explicitScheme = submitted.match(/^([a-z][a-z0-9+.-]*):\/\//i)?.[1]?.toLowerCase()
  if (explicitScheme && explicitScheme !== 'http' && explicitScheme !== 'https') throw new UrlInputError('UNSUPPORTED_PROTOCOL')
  const hasScheme = /^https?:\/\//i.test(submitted)
  const candidate = hasScheme ? submitted : `https://${submitted}`
  let parsed: URL
  try {
    parsed = new URL(candidate)
  } catch {
    throw new UrlInputError('INVALID_URL')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new UrlInputError('UNSUPPORTED_PROTOCOL')
  if (!parsed.hostname) throw new UrlInputError('INVALID_URL')

  const host = parsed.hostname.toLowerCase()
  const rawHost = rawHostFrom(submitted) || host
  const findings: LinkInspection['warning_signs'] = []
  let score = 0
  const add = (evidence: string, reason: string, points: number) => {
    if (!evidence || findings.some((finding) => finding.evidence === evidence && finding.reason === reason)) return
    findings.push({ evidence, reason, severity: points >= 35 ? 'HIGH' : points >= 20 ? 'MODERATE' : 'LOW' })
    score += points
  }

  if (parsed.username || parsed.password) add(exactToken(submitted, '@'), 'The address includes text before “@”. This can make the actual destination harder to notice.', 35)
  if (hasScheme && parsed.protocol === 'http:') add(exactToken(submitted, 'http://'), 'This address uses HTTP, so the connection is not encrypted in the way HTTPS is.', 18)
  if (!hasScheme) add(submitted, 'The address did not explicitly show a web protocol. PAUSE assumed HTTPS only to parse its structure.', 5)
  if (isIpHost(host)) add(rawHost, 'The address uses a numeric network address instead of a recognizable domain name.', 35)
  if (host.split('.').some((part) => part.startsWith('xn--'))) add(rawHost, 'The domain uses punycode. Some international characters can resemble familiar Latin letters.', 30)
  // eslint-disable-next-line no-control-regex
  if (/[^\u0000-\u007f]/.test(rawHost)) add(exactToken(submitted, [...rawHost].find((char) => /[^\u0000-\u007f]/.test(char)) ?? rawHost), 'The domain contains non-ASCII characters. Similar-looking characters can be difficult to distinguish.', 25)
  if (shorteners.has(host.replace(/^www\./, ''))) add(rawHost, 'This is a link-shortening domain, so the final destination is hidden from this text-only check.', 15)

  const labels = host.split('.').filter(Boolean)
  const lastTwo = labels.slice(-2).join('.')
  const suffixSize = multiPartSuffixes.has(lastTwo) ? 2 : 1
  const subdomainCount = Math.max(0, labels.length - suffixSize - 1)
  if (subdomainCount >= 3) add(rawHost, 'This address has several subdomain levels. The important part is the registered domain near the end.', 14)

  const tld = labels.at(-1) ?? ''
  if (suspiciousTlds.has(tld)) add(exactToken(rawHost, `.${tld}`), `The “.${tld}” ending is less commonly used and deserves an extra check. A TLD alone does not prove fraud.`, 18)

  const isKnownOfficialDomain = brands.some(({ domains }) => domains.some((domain) => host === domain || host.endsWith(`.${domain}`)))
  if (!isKnownOfficialDomain) {
    const hostLabels = labels.slice(0, -suffixSize)
    let brandFlagged = false
    for (const brand of brands) {
      for (const token of brand.tokens) {
        const hostMatch = hostLabels.find((label) => label.includes(token))
        const pathMatch = `${parsed.pathname} ${parsed.search}`.toLowerCase().includes(token)
        const typoMatch = token.length >= 4 ? hostLabels.find((label) => label.length >= 4 && editDistance(label, token) <= (token.length >= 7 ? 2 : 1)) : undefined
        if (hostMatch || pathMatch || typoMatch) {
          const matched = hostMatch ?? typoMatch ?? token
          const evidence = exactToken(submitted, matched)
          const type = typoMatch && !hostMatch ? 'resembles a brand name with a spelling change' : 'places a brand name outside a known official domain'
          add(evidence, `This address ${type}. The brand name alone does not establish who controls the site.`, 38)
          brandFlagged = true
          break
        }
      }
      if (brandFlagged) break
    }
  }

  score = Math.min(100, score)
  const riskLevel = classifyRisk(score)
  const summary = findings.length
    ? `This address has ${findings.length} structural pattern${findings.length === 1 ? '' : 's'} to check. This is preliminary analysis; the destination and its reputation were not checked.`
    : 'This check did not find the listed structural warning patterns. That is not proof the destination is safe.'
  const result = {
    submitted_url: submitted,
    hostname: host,
    protocol: parsed.protocol as 'http:' | 'https:',
    protocol_was_provided: hasScheme,
    risk_score: score,
    risk_level: riskLevel,
    summary,
    warning_signs: findings.slice(0, 12),
    limitations,
  }
  return result
}

export default async function inspectUrl(request: Request): Promise<Response> {
  if (request.method !== 'POST') return jsonResponse({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST to inspect an address.' } }, 405)
  const length = Number(request.headers.get('content-length') ?? 0)
  if (length > MAX_REQUEST_BYTES) return jsonResponse({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'That address is too long. Try a shorter URL.' } }, 413)

  let rawBody: string
  try { rawBody = await request.text() } catch { return jsonResponse({ error: { code: 'INVALID_REQUEST', message: 'The request format was invalid.' } }, 400) }
  if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) return jsonResponse({ error: { code: 'PAYLOAD_TOO_LARGE', message: 'That address is too long. Try a shorter URL.' } }, 413)
  let body: unknown
  try { body = JSON.parse(rawBody) } catch { return jsonResponse({ error: { code: 'INVALID_REQUEST', message: 'The request format was invalid.' } }, 400) }
  const input = linkInspectionRequestSchema.safeParse(body)
  if (!input.success) {
    const message = input.error.issues[0]?.message ?? 'Enter a valid website address.'
    return jsonResponse({ error: { code: 'INVALID_REQUEST', message } }, 400)
  }

  try {
    const inspection = analyzeUrl(input.data.url)
    return jsonResponse({ inspection })
  } catch (error) {
    if (error instanceof UrlInputError) {
      const message = error.code === 'UNSUPPORTED_PROTOCOL' ? 'Enter a website address that starts with http:// or https://.' : 'That does not look like a valid website address. Check it and try again.'
      return jsonResponse({ error: { code: error.code, message } }, 400)
    }
    if (error instanceof z.ZodError) return jsonResponse({ error: { code: 'INVALID_REQUEST', message: 'Enter a valid website address.' } }, 400)
    return jsonResponse({ error: { code: 'INSPECTION_UNAVAILABLE', message: 'This address could not be inspected. Please try again.' } }, 500)
  }
}
