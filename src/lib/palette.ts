/* ============================================================================
   palette.ts — the flash colours and their assignation to chapters / rows
   ----------------------------------------------------------------------------
   Canvas 2D and SVG cannot read CSS custom properties cheaply per cell, so
   the six flash colours live once here and are mirrored in tokens.css. Every
   assignment is deterministic: a group, a segment or a project always wears
   the same square.
   ========================================================================== */

export const FLASH = {
  blue: '#0a2fff',
  red: '#ff3b14',
  yellow: '#ffb703',
  pink: '#ff9bea',
  cyan: '#00a6e8',
  olive: '#00bf34',
} as const

export type FlashName = keyof typeof FLASH

export const FLASH_ORDER: FlashName[] = ['blue', 'red', 'yellow', 'pink', 'cyan', 'olive']

/** Deterministic pick from the six flash colours. */
export function flashAt(index: number): FlashName {
  return FLASH_ORDER[((index % FLASH_ORDER.length) + FLASH_ORDER.length) % FLASH_ORDER.length]
}

export const SEGMENT_COLORS: Record<string, FlashName> = {
  lan: 'blue',
  admin: 'red',
  prod: 'yellow',
  preprod: 'pink',
  iot: 'cyan',
  guest: 'olive',
  mgmt: 'blue',
  home: 'pink',
}

export const PROJECT_COLORS: Record<string, FlashName> = {
  ludex: 'blue',
  fleett: 'pink',
  calque: 'yellow',
  cipherbot: 'olive',
}

export const GROUP_COLORS: Record<string, FlashName> = {
  media: 'blue',
  files: 'cyan',
  dev: 'olive',
  access: 'yellow',
  ops: 'pink',
  net: 'red',
  lab: 'red',
}

export const CHAPTER_COLORS: Record<string, FlashName> = {
  cover: 'blue',
  statement: 'olive',
  lab: 'cyan',
  services: 'yellow',
  defense: 'red',
  practice: 'pink',
  work: 'olive',
  contact: 'blue',
}
