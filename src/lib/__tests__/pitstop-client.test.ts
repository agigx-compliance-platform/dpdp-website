import { AxiosError, AxiosHeaders, CanceledError } from 'axios'
import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../api', () => ({
  initiatePitstopScan: vi.fn(),
  getPitstopLeaderboard: vi.fn(),
  getScanStatus: vi.fn(),
  getScanReport: vi.fn(),
}))

import { getPitstopLeaderboard, initiatePitstopScan } from '../api'
import { consentErrorMessage, isAbort, loadPitstopLeaderboard, startPitstopScan } from '../pitstop-client'

const initiate = vi.mocked(initiatePitstopScan)
const leaderboard = vi.mocked(getPitstopLeaderboard)

function axiosError(status?: number, data?: unknown, code?: string): AxiosError {
  const config = { headers: new AxiosHeaders() }
  const response =
    status === undefined
      ? undefined
      : { status, statusText: '', headers: {}, config, data }
  return new AxiosError('Request failed', code, config, {}, response)
}

beforeEach(() => {
  initiate.mockReset()
  leaderboard.mockReset()
})

describe('startPitstopScan', () => {
  it('returns the scan ID from consent', async () => {
    initiate.mockResolvedValue({ data: { success: true, data: { scanId: 'abc-123' } } } as never)
    await expect(startPitstopScan('  example.com ')).resolves.toEqual({ scanId: 'abc-123' })
    expect(initiate).toHaveBeenCalledWith('example.com', undefined)
  })

  it('passes the abort signal on', async () => {
    initiate.mockResolvedValue({ data: { data: { scanId: 'x' } } } as never)
    const controller = new AbortController()
    await startPitstopScan('example.com', controller.signal)
    expect(initiate).toHaveBeenCalledWith('example.com', controller.signal)
  })

  it.each(['localhost', '10.0.0.5', '169.254.169.254', 'metadata.google.internal', 'not a domain'])(
    'refuses %s without calling consent',
    async (host) => {
      await expect(startPitstopScan(host)).rejects.toThrow()
      expect(initiate).not.toHaveBeenCalled()
    },
  )

  it('fails clearly when consent returns no scan ID', async () => {
    initiate.mockResolvedValue({ data: { data: {} } } as never)
    await expect(startPitstopScan('example.com')).rejects.toThrow('The scan could not start. Try again.')
  })
})

describe('loadPitstopLeaderboard', () => {
  it('unwraps the consent envelope', async () => {
    const board = { entries: [{ rank: 1, domain: 'a.com', score: 90, scannedAt: '' }] }
    leaderboard.mockResolvedValue({ data: { success: true, data: board } } as never)
    await expect(loadPitstopLeaderboard()).resolves.toEqual(board)
    expect(leaderboard).toHaveBeenCalledWith(5)
  })
})

describe('consentErrorMessage', () => {
  it("shows consent's own message, such as its rate limit", () => {
    const err = axiosError(429, { success: false, message: 'Rate limit exceeded. Try again in 60 seconds.' })
    expect(consentErrorMessage(err)).toBe('Rate limit exceeded. Try again in 60 seconds.')
  })

  it('explains a rate limit without a message', () => {
    expect(consentErrorMessage(axiosError(429, ''))).toBe('Too many scans from your network. Try again in an hour.')
  })

  it('explains a timeout', () => {
    expect(consentErrorMessage(axiosError(undefined, undefined, 'ECONNABORTED'))).toBe(
      'The scan service took too long to answer. Try again.',
    )
  })

  it('explains a network failure', () => {
    expect(consentErrorMessage(axiosError(undefined, undefined, 'ERR_NETWORK'))).toBe(
      'The scan service could not be reached. Check your connection and try again.',
    )
  })

  it('falls back for other HTTP errors', () => {
    expect(consentErrorMessage(axiosError(500, '<html>'), 'Analysis failed')).toBe('Analysis failed')
  })

  it('keeps plain error messages, such as the host check', () => {
    expect(consentErrorMessage(new Error('That host cannot be scanned'))).toBe('That host cannot be scanned')
  })

  it('uses no dashes in any message', () => {
    const messages = [
      consentErrorMessage(axiosError(429, '')),
      consentErrorMessage(axiosError(undefined, undefined, 'ECONNABORTED')),
      consentErrorMessage(axiosError(undefined, undefined, 'ERR_NETWORK')),
      consentErrorMessage('x'),
    ]
    for (const m of messages) expect(m).not.toMatch(/[–—]/)
  })
})

describe('isAbort', () => {
  it('recognises axios cancellation and AbortError', () => {
    expect(isAbort(new CanceledError())).toBe(true)
    expect(isAbort(new DOMException('stop', 'AbortError'))).toBe(true)
    expect(isAbort(new Error('other'))).toBe(false)
  })
})
