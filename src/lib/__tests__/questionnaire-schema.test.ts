import { describe, expect, it } from 'vitest'
import {
  consentStepSchema,
  launchStepSchema,
  step5Schema,
  zodFieldErrors,
} from '../questionnaire-schema'

function errorsOf(run: () => unknown): Record<string, string> {
  try {
    run()
  } catch (err) {
    return zodFieldErrors(err)
  }
  return {}
}

describe('questionnaire schemas (zod 4)', () => {
  it('shows the consent message when consent is not given', () => {
    expect(errorsOf(() => consentStepSchema.parse({ consentGiven: false }))).toEqual({
      consentGiven: 'You must consent to proceed',
    })
  })

  it('accepts consent', () => {
    expect(consentStepSchema.parse({ consentGiven: true })).toEqual({ consentGiven: true })
  })

  it('reports each launch field with its own message', () => {
    expect(
      errorsOf(() => launchStepSchema.parse({ websiteUrl: 'not a url', email: 'nope', name: '', company: '' })),
    ).toEqual({
      websiteUrl: 'Please enter a valid URL',
      email: 'Please enter a valid email',
      name: 'Name is required',
      company: 'Company name is required',
    })
  })

  it('accepts a complete launch step', () => {
    const value = { websiteUrl: 'https://example.com', email: 'a@example.com', name: 'A', company: 'B' }
    expect(launchStepSchema.parse(value)).toEqual(value)
  })

  it('limits priorities to three', () => {
    expect(errorsOf(() => step5Schema.parse({ priorities: ['a', 'b', 'c', 'd'] }))).toEqual({
      priorities: 'Select up to 3 priorities',
    })
  })
})

describe('zodFieldErrors', () => {
  it('returns nothing for errors that are not from zod', () => {
    expect(zodFieldErrors(new Error('boom'))).toEqual({})
    expect(zodFieldErrors('boom')).toEqual({})
  })

  it('keeps the first message per field', () => {
    const errors = errorsOf(() => step5Schema.parse({ priorities: [] }))
    expect(Object.keys(errors)).toEqual(['priorities'])
  })
})
