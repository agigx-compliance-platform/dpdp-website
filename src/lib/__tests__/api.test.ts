import { describe, expect, it } from 'vitest'
import { consentApi, downloadReportPdfUrl } from '../api'

describe('consent API client', () => {
  it('never sends cookies to consent', () => {
    expect(consentApi.defaults.withCredentials).toBe(false)
  })

  it('calls consent directly, not a website route', () => {
    expect(consentApi.defaults.baseURL).toBe('http://localhost:8084')
  })

  it('builds the PDF link on the consent URL and encodes the scan ID', async () => {
    await expect(downloadReportPdfUrl('a/b')).resolves.toBe(
      'http://localhost:8084/api/v1/sdk/website/scan/report/a%2Fb/pdf',
    )
  })
})
