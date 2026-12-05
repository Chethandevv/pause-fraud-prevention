const baseUrl = process.env.PAUSE_FUNCTION_URL ?? 'http://localhost:8888/api/analyse'
const scenarios = [
  {
    name: 'Fake bank KYC',
    text: 'URGENT: Your SBI account will be blocked in 30 minutes. Complete your KYC immediately using this link.',
  },
  {
    name: 'Fake job offer',
    text: 'Congratulations! You have been selected for a remote job paying ₹45,000 per month. Pay ₹999 registration fees to activate your offer.',
  },
  {
    name: 'Fake police threat',
    text: 'This is an official investigation. Your Aadhaar is connected to illegal activity. Do not disconnect this call. Transfer your funds for verification.',
  },
  {
    name: 'Suspicious courier message',
    text: 'Your parcel delivery has failed. Pay ₹25 immediately to reschedule delivery.',
  },
  {
    name: 'Benign delivery confirmation',
    text: 'Your package has been delivered. Thank you for shopping with us.',
  },
]

let failures = 0
for (const scenario of scenarios) {
  try {
    const response = await fetch(baseUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: scenario.text }),
    })
    const payload = await response.json().catch(() => null)
    if (!response.ok || !payload?.analysis) {
      failures += 1
      const message = payload?.error?.message ?? `Function returned HTTP ${response.status}`
      console.log(`FAIL  ${scenario.name}: ${message}`)
      continue
    }
    const result = payload.analysis
    console.log(`PASS  ${scenario.name}: ${result.risk_level} (${result.risk_score}/100) · ${result.scam_category}`)
    for (const warning of result.warning_signs) {
      console.log(`      ${warning.severity}: “${warning.evidence}” — ${warning.reason}`)
    }
  } catch {
    failures += 1
    console.log(`FAIL  ${scenario.name}: could not reach ${baseUrl}`)
  }
}

console.log(`\n${scenarios.length - failures}/${scenarios.length} scenarios returned valid live analyses.`)
process.exitCode = failures === 0 ? 0 : 1
