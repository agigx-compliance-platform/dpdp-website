import { isAxiosError, isCancel } from 'axios'
import { getPitstopLeaderboard, initiatePitstopScan, type PitstopLeaderboardResponse } from './api'
import { assertPublicScanTarget } from './private-host'
import { unwrapConsentApiEnvelope } from './website-scan'

/**
 * Privacy Exposed calls consent straight from the browser. This replaces the website's old
 * /api/privacy-pitstop/* routes, which only passed the calls on and made every visitor share the
 * website server's scan limit.
 */

/** Starts a scan of a public site. Obvious private or local hosts are refused before any call; consent makes the real check. */
export async function startPitstopScan(domain: string, signal?: AbortSignal): Promise<{ scanId: string }> {
  const target = domain.trim()
  assertPublicScanTarget(target)
  const res = await initiatePitstopScan(target, signal)
  const data = unwrapConsentApiEnvelope<{ scanId?: unknown } | null>(res)
  const scanId = typeof data?.scanId === 'string' ? data.scanId.trim() : ''
  if (!scanId) throw new Error('The scan could not start. Try again.')
  return { scanId }
}

export async function loadPitstopLeaderboard(limit = 5): Promise<PitstopLeaderboardResponse> {
  const res = await getPitstopLeaderboard(limit)
  return unwrapConsentApiEnvelope<PitstopLeaderboardResponse>(res)
}

/** True when the call was stopped by our own AbortController (the page's time limit). */
export function isAbort(err: unknown): boolean {
  return isCancel(err) || (err instanceof Error && err.name === 'AbortError')
}

/**
 * Message to show for a failed consent call. Consent's own message wins (for example its rate limit
 * text, "Rate limit exceeded. Try again in 1200 seconds."), as it did when the website server passed it on.
 */
export function consentErrorMessage(err: unknown, fallback = 'The scan could not start. Try again.'): string {
  if (isAxiosError(err)) {
    const data = err.response?.data as { message?: unknown; error?: unknown } | undefined
    const message = [data?.message, data?.error].find((m): m is string => typeof m === 'string' && m.trim() !== '')
    if (message) return message.trim()
    if (err.response?.status === 429) return 'Too many scans from your network. Try again in an hour.'
    if (err.code === 'ECONNABORTED' || err.code === 'ETIMEDOUT') return 'The scan service took too long to answer. Try again.'
    if (!err.response) return 'The scan service could not be reached. Check your connection and try again.'
    return fallback
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}
