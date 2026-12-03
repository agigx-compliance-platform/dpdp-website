import axios from 'axios'
import type { EnquiryFormData, QuestionnaireResponses, ScanStatusResponse, ScanReportResponse, Recommendation } from './types'
import { CONSENT_API_URL } from './site-endpoints'

/**
 * The browser calls the Consent Management Service directly (no website server in between), so
 * consent sees each visitor's own IP for its rate limits. Public website endpoints need no session,
 * so cookies are never sent.
 */
export const consentApi = axios.create({
  baseURL: CONSENT_API_URL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
  timeout: 90_000,
})

async function getApiClient() {
  return consentApi
}

export async function submitEnquiry(data: EnquiryFormData) {
  return (await getApiClient()).post('/api/v1/sdk/website/enquiry', {
    name: data.name,
    email: data.email,
    phone: data.phone,
    company: data.company,
    role: data.role,
    subject: data.subject,
    message: data.message,
    sourcePage: 'contact',
  })
}

export async function submitQuestionnaire(data: QuestionnaireResponses) {
  return (await getApiClient()).post<{ data: { sessionId: string; message: string } }>('/api/v1/sdk/website/questionnaire', {
    role: data.role,
    orgType: data.orgType,
    journeyStage: data.journeyStage,
    dataTypes: data.dataTypes,
    priorities: data.priorities,
    supportType: data.supportType,
    wantsScan: data.wantsScan,
    websiteUrl: data.websiteUrl,
    email: data.email,
    name: data.name,
    company: data.company,
    consentGiven: data.consentGiven,
  })
}

export async function initiateScan(data: {
  url: string
  email: string
  name: string
  company: string
  consent: boolean
  sessionId?: string
}) {
  return (await getApiClient()).post<{ data: { scanId: string; sessionId: string } }>(
    '/api/v1/sdk/website/scan/initiate',
    data,
    { timeout: 300_000 }
  )
}

export async function getScanStatus(scanId: string) {
  return (await getApiClient()).get<{ data: ScanStatusResponse }>(
    `/api/v1/sdk/website/scan/status/${scanId}`,
    { timeout: 30_000 }
  )
}

export async function getScanReport(scanId: string) {
  return (await getApiClient()).get<{ data: ScanReportResponse }>(
    `/api/v1/sdk/website/scan/report/${scanId}`,
    { timeout: 300_000 }
  )
}

export async function initiatePitstopScan(url: string, signal?: AbortSignal) {
  return (await getApiClient()).post<{ data: { scanId: string } }>(
    '/api/v1/sdk/website/scan/pitstop/initiate',
    { url },
    { timeout: 300_000, signal }
  )
}

export async function getPitstopScanStatus(scanId: string) {
  return (await getApiClient()).get<{ data: ScanStatusResponse }>(
    `/api/v1/sdk/website/scan/pitstop/status/${scanId}`,
    { timeout: 30_000 }
  )
}

export async function getPitstopScanReport(scanId: string) {
  return (await getApiClient()).get<{ data: import('./privacy-pitstop/types').AnalysisResult }>(
    `/api/v1/sdk/website/scan/pitstop/report/${scanId}`,
    { timeout: 300_000 }
  )
}


export async function downloadReportPdfUrl(scanId: string): Promise<string> {
  return `${CONSENT_API_URL}/api/v1/sdk/website/scan/report/${encodeURIComponent(scanId)}/pdf`
}

export async function deliverScanReport(
  scanId: string,
  data: {
    role: string
    orgType: string
    journeyStage: string
    dataTypes: string[]
    priorities: string[]
    supportType: string[]
    recommendations: Pick<Recommendation, 'type' | 'id' | 'title' | 'reason' | 'relevanceScore'>[]
  }
) {
  return (await getApiClient()).post<{ data: { delivered: boolean; email?: string; alreadySent?: boolean } }>(
    `/api/v1/sdk/website/scan/report/${scanId}/deliver`,
    data,
    { timeout: 60_000 }
  )
}

export async function submitContactForm(data: EnquiryFormData) {
  return (await getApiClient()).post('/api/v1/sdk/website/enquiry', {
    ...data,
    sourcePage: 'contact',
  })
}

export interface PitstopLeaderboardItem {
  rank: number
  domain: string
  score: number
  scannedAt: string
  detail?: unknown
}

export interface PitstopLeaderboardResponse {
  entries: PitstopLeaderboardItem[]
  topGainers?: PitstopLeaderboardItem[]
  topLeaderboard?: PitstopLeaderboardItem[]
  topLosers?: PitstopLeaderboardItem[]
  loserBoard?: PitstopLeaderboardItem[]
}

export async function getPitstopLeaderboard(limit = 5) {
  return (await getApiClient()).get<{
    data: PitstopLeaderboardResponse
  }>('/api/v1/sdk/website/scan/pitstop/leaderboard', {
    params: { limit },
    timeout: 90_000,
  })
}

