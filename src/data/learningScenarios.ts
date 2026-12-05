import type { WarningSignData } from '../types/analysis'

export type ScenarioAnswer = 'SAFE' | 'SUSPICIOUS'

export interface LearningScenario {
  id: string
  title: string
  message: string
  answer: ScenarioAnswer
  warningSigns: WarningSignData[]
  explanation: string
  response: string
}

export const learningScenarios: LearningScenario[] = [
  {
    id: 'sbi-kyc',
    title: 'Bank KYC message',
    message: 'SBI ALERT: Your account will be blocked today. Update KYC now using this link to keep your account active.',
    answer: 'SUSPICIOUS',
    warningSigns: [
      { evidence: 'will be blocked today', reason: 'A short deadline and threat can pressure you to act before checking.', severity: 'HIGH' },
      { evidence: 'using this link', reason: 'An unexpected link can lead to a lookalike sign-in page.', severity: 'MODERATE' },
    ],
    explanation: 'A threat tied to an urgent account problem and an unexpected link are warning signs. A message alone does not prove who sent it.',
    response: 'Do not use the link. Open your bank’s app yourself or call the number printed on your card.',
  },
  {
    id: 'digital-arrest',
    title: 'Police “digital arrest” call',
    message: 'This is a confidential police investigation. Do not disconnect or tell your family. Transfer funds for verification now.',
    answer: 'SUSPICIOUS',
    warningSigns: [
      { evidence: 'Do not disconnect', reason: 'Keeping someone on a call can stop them from seeking independent advice.', severity: 'HIGH' },
      { evidence: 'tell your family', reason: 'Secrecy isolates you from people who could help check the claim.', severity: 'HIGH' },
      { evidence: 'Transfer funds for verification now', reason: 'A request to transfer money under official pressure is a serious warning sign.', severity: 'CRITICAL' },
    ],
    explanation: 'The caller combines claimed authority, secrecy, fear, and a money transfer request. Caller ID can be spoofed.',
    response: 'End the call. Do not transfer money. Contact a trusted person and verify through an independently found official channel.',
  },
  {
    id: 'courier-fee',
    title: 'Small courier fee',
    message: 'Delivery failed. Pay ₹25 to reschedule your parcel today: courier-update.example',
    answer: 'SUSPICIOUS',
    warningSigns: [
      { evidence: 'Pay ₹25', reason: 'A small fee can be used to make an unexpected payment request feel harmless.', severity: 'MODERATE' },
      { evidence: 'courier-update.example', reason: 'The visible address is not enough to establish that it belongs to a delivery company.', severity: 'MODERATE' },
    ],
    explanation: 'Unexpected delivery fees can lead to fake payment pages that collect card details. The example address is simulated.',
    response: 'Check the order in the retailer or courier app you already use. Do not enter payment details through the message.',
  },
  {
    id: 'work-from-home',
    title: 'Work-from-home job offer',
    message: 'You are selected for a remote job paying ₹45,000 a month. Pay ₹999 registration fees to activate your offer.',
    answer: 'SUSPICIOUS',
    warningSigns: [
      { evidence: 'selected for a remote job', reason: 'An offer without a clear application or interview can be hard to verify.', severity: 'LOW' },
      { evidence: 'Pay ₹999 registration fees', reason: 'Upfront payment tied to getting a job is a strong warning sign.', severity: 'HIGH' },
    ],
    explanation: 'The request for payment to activate a job offer is the clearest warning sign here.',
    response: 'Do not pay. Research the employer independently and contact it using details from its official website.',
  },
  {
    id: 'investment',
    title: 'High-return investment',
    message: 'Guaranteed 5x returns this month. Join our private group today and send your deposit to secure your place.',
    answer: 'SUSPICIOUS',
    warningSigns: [
      { evidence: 'Guaranteed 5x returns', reason: 'Guaranteed unusually high returns are not a reliable investment promise.', severity: 'HIGH' },
      { evidence: 'private group', reason: 'A private group can limit outside scrutiny and independent advice.', severity: 'MODERATE' },
      { evidence: 'send your deposit', reason: 'The message asks for money before you have verified the investment.', severity: 'HIGH' },
    ],
    explanation: 'High guaranteed returns, urgency, and a request to send money deserve careful independent checking.',
    response: 'Do not transfer funds based on a message. Check the provider and relevant regulator through official sources.',
  },
  {
    id: 'family-emergency',
    title: 'Family emergency request',
    message: 'I lost my phone and need help right away. Please send money to this new account and keep it between us.',
    answer: 'SUSPICIOUS',
    warningSigns: [
      { evidence: 'right away', reason: 'Urgency can push you to skip a call or other identity check.', severity: 'MODERATE' },
      { evidence: 'new account', reason: 'A changed payment destination needs confirmation through a trusted channel.', severity: 'HIGH' },
      { evidence: 'keep it between us', reason: 'A secrecy request can prevent you from asking family for help.', severity: 'HIGH' },
    ],
    explanation: 'Even if the story sounds familiar, a new number and account can be used to impersonate someone you know.',
    response: 'Call the person using a number you already know. Ask a private question only they would know before acting.',
  },
  {
    id: 'delivery-confirmation',
    title: 'Delivery confirmation',
    message: 'Your package has been delivered. Thank you for shopping with us.',
    answer: 'SAFE',
    warningSigns: [],
    explanation: 'This short message contains no link, threat, secret request, or payment demand. That does not verify who sent it.',
    response: 'If you are unsure, check the order in the shopping app or account you normally use.',
  },
]
