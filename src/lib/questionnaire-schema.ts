import { z } from 'zod'

export const step1Schema = z.object({
  role: z.string().min(1, 'Please select your role'),
})

export const step2Schema = z.object({
  orgType: z.string().min(1, 'Please select your organization type'),
})

export const step3Schema = z.object({
  journeyStage: z.string().min(1, 'Please select your journey stage'),
})

export const step4Schema = z.object({
  dataTypes: z.array(z.string()).min(1, 'Select at least one data type'),
})

export const step5Schema = z.object({
  priorities: z
    .array(z.string())
    .min(1, 'Select at least one priority')
    .max(3, 'Select up to 3 priorities'),
})

export const step6Schema = z.object({
  supportType: z.array(z.string()).min(1, 'Select at least one support type'),
})

/** Live wizard: 0 = launch (URL/contact), 1–6 = questions, 7 = consent. */
export const launchStepSchema = z.object({
  websiteUrl: z.string().url('Please enter a valid URL'),
  email: z.string().email('Please enter a valid email'),
  name: z.string().min(1, 'Name is required'),
  company: z.string().min(1, 'Company name is required'),
})

export const step7Schema = z.object({
  wantsScan: z.boolean(),
})

/** @deprecated Use launchStepSchema - wizard launch is step 0, not step 8. */
export const step8Schema = launchStepSchema

export const consentStepSchema = z.object({
  consentGiven: z.literal(true, { error: 'You must consent to proceed' }),
})

/** @deprecated Use consentStepSchema - wizard consent is step 7. */
export const step9Schema = consentStepSchema

export const questionnaireSchema = z.object({
  role: z.string().min(1),
  orgType: z.string().min(1),
  journeyStage: z.string().min(1),
  dataTypes: z.array(z.string()).min(1),
  priorities: z.array(z.string()).min(1).max(3),
  supportType: z.array(z.string()).min(1),
  wantsScan: z.boolean(),
  websiteUrl: z.string().url().optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  name: z.string().optional().or(z.literal('')),
  company: z.string().optional().or(z.literal('')),
  consentGiven: z.boolean(),
})

export type QuestionnaireFormData = z.infer<typeof questionnaireSchema>

export const stepSchemas = [
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  step5Schema,
  step6Schema,
  step7Schema,
  step8Schema,
  step9Schema,
] as const

/** Field name to first error message, from a failed `parse`. Anything that isn't a ZodError gives no errors. */
export function zodFieldErrors(err: unknown, fallbackKey = 'general'): Record<string, string> {
  if (!(err instanceof z.ZodError)) return {}
  const errors: Record<string, string> = {}
  for (const issue of err.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : fallbackKey
    if (!(key in errors)) errors[key] = issue.message
  }
  return errors
}
