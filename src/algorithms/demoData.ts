import type { AlgoStep } from './types'

export function normalizeSteps(
  steps: { algorithm_detail?: string; security_note?: string }[],
): AlgoStep[] {
  return steps.map(
    (step) =>
      ({
        ...step,
        algorithm_detail: step.algorithm_detail || undefined,
        security_note: step.security_note || undefined,
      }) as AlgoStep,
  )
}

export function extractData(
  source: Record<string, unknown>,
  prefix: string,
  rows: number,
  cols?: number,
) {
  const result: number[] = []
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < (cols ?? 1); j++) {
      const key = cols === undefined ? `${prefix}[${i}]` : `${prefix}[${i}][${j}]`
      const values = source[key]
      if (values) result.push(...(values as number[]))
    }
  }
  return result.length ? result : null
}
