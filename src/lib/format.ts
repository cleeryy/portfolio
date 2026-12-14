import type { Lang } from './i18n'

/** '2026-11-08' → '08/11/2026'. Every printed source date uses this form. */
export function slashDate(iso: string): string {
  const parts = iso.split('-')
  if (parts.length !== 3) return iso
  return `${parts[2]}/${parts[1]}/${parts[0]}`
}

/** Digit grouping for the active language: 14 700 in FR, 14,700 in EN. */
export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === 'fr' ? 'fr-FR' : 'en-GB').format(value)
}

/** The filtered share of a count, rounded to the nearest whole percent. */
export function dropPercent(before: number, after: number): number {
  if (before <= 0) return 0
  return Math.round((1 - after / before) * 100)
}

/** Two digits, the way a printed docket counts. */
export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}
