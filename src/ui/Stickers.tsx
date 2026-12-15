import { useId } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { FLASH } from '../lib/palette'
import './stickers.css'

/* ============================================================================
   Stickers — eight homemade cutout marks for the statement (v16)
   ----------------------------------------------------------------------------
   No external image, no third-party asset: every sticker is a 48×48 inline
   SVG drawn from the site's ink + flash palette. A paper halo strokes each
   silhouette first, then the ink outline + flat colour, then the details, so
   a sticker reads like a die-cut shape laid over the paragraph.

   The slight tilt is baked into the SVG group, not the host element: the
   paragraph's scroll scrub transforms the <span> only (scale / y), and the
   reduced-motion final state has no CSS transform on the sticker at all.
   ========================================================================== */

export type StickerKind =
  | 'server'
  | 'shield'
  | 'lock'
  | 'eye'
  | 'disk'
  | 'terminal'
  | 'bug'
  | 'bolt'

const PAPER = '#f4f3ee'
const INK = '#0e0e0e'

type StickerDef = {
  color: string
  tilt: number
  size: number
  geometry: ReactNode
  details: ReactNode
}

const DEFS: Record<StickerKind, StickerDef> = {
  server: {
    color: FLASH.blue,
    tilt: -7,
    size: 0.94,
    geometry: (
      <g>
        <rect x="7" y="8" width="34" height="14" />
        <rect x="7" y="26" width="34" height="14" />
      </g>
    ),
    details: (
      <>
        <rect x="12" y="12" width="5" height="6" fill={PAPER} />
        <rect x="20" y="13" width="15" height="4" fill={INK} />
        <circle cx="35.5" cy="15" r="1.7" fill={PAPER} />
        <rect x="12" y="30" width="5" height="6" fill={PAPER} />
        <rect x="20" y="31" width="15" height="4" fill={INK} />
        <circle cx="35.5" cy="33" r="1.7" fill={PAPER} />
      </>
    ),
  },
  shield: {
    color: FLASH.red,
    tilt: 6,
    size: 0.9,
    geometry: (
      <path d="M24 4.5 40 9.5V23c0 9.2-6.6 16.3-16 20.5C14.6 39.3 8 32.2 8 23V9.5Z" />
    ),
    details: (
      <path
        d="M16 23.5 21.5 29 32.5 17.5"
        fill="none"
        stroke={PAPER}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  lock: {
    color: FLASH.yellow,
    tilt: -5,
    size: 0.9,
    geometry: (
      <path
        fillRule="evenodd"
        d="M10 20h28v22H10V20Zm4 0v-5c0-7.6 20-7.6 20 0v5h-4.6v-5c0-4.4-10.8-4.4-10.8 0v5H14Z"
      />
    ),
    details: (
      <>
        <circle cx="24" cy="29" r="3.6" fill={INK} />
        <rect x="22.4" y="31" width="3.2" height="6.4" rx="1" fill={INK} />
      </>
    ),
  },
  eye: {
    color: FLASH.olive,
    tilt: 8,
    size: 0.95,
    geometry: (
      <g>
        <circle cx="20" cy="20" r="14" />
        <path d="M30.5 30.5 43 43l-3.6 3.6-12.5-12.5Z" />
      </g>
    ),
    details: (
      <>
        <path
          d="M11 20q9-9 18 0-9 9-18 0Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="20" r="3.7" fill={INK} />
        <circle cx="21.2" cy="18.7" r="1.1" fill={PAPER} />
      </>
    ),
  },
  disk: {
    color: FLASH.cyan,
    tilt: -9,
    size: 0.88,
    geometry: <path d="M8 8h25l7 7v25H8Z" />,
    details: (
      <>
        <rect
          x="15"
          y="8.5"
          width="14"
          height="11"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2"
        />
        <rect x="23.5" y="10.5" width="3" height="7" fill={INK} />
        <rect
          x="13"
          y="24"
          width="22"
          height="14"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2"
        />
        <rect x="17" y="28.5" width="14" height="2.2" fill={INK} />
        <rect x="17" y="32.5" width="9" height="2.2" fill={INK} />
      </>
    ),
  },
  terminal: {
    color: INK,
    tilt: 5,
    size: 0.88,
    geometry: <rect x="5" y="10" width="38" height="28" rx="2" />,
    details: (
      <>
        <path
          d="M14 18.5 20.5 24 14 29.5"
          fill="none"
          stroke={FLASH.yellow}
          strokeWidth="3.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="24" y="27.5" width="10" height="3.4" fill={PAPER} />
      </>
    ),
  },
  bug: {
    color: FLASH.pink,
    tilt: -11,
    size: 0.92,
    geometry: (
      <g>
        <ellipse cx="24" cy="27.5" rx="11" ry="13.5" />
        <circle cx="24" cy="11.5" r="5.6" />
      </g>
    ),
    details: (
      <>
        <path
          d="M14.5 20 7.5 16.5M13 27.5H5M14.5 34.5 7.5 38.5M33.5 20l7-3.5M35 27.5h8M33.5 34.5l7 4M20.5 7.5 16.5 3M27.5 7.5l4-4.5"
          fill="none"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="square"
        />
        <path d="M24 20.5v20" fill="none" stroke={INK} strokeWidth="2.4" />
        <circle cx="20.8" cy="11" r="1.4" fill={PAPER} />
        <circle cx="27.2" cy="11" r="1.4" fill={PAPER} />
      </>
    ),
  },
  bolt: {
    color: FLASH.yellow,
    tilt: 10,
    size: 0.94,
    geometry: <path d="M28.5 3.5 10.5 26.5h11.8L17.8 44.5 38 21H26.2Z" />,
    details: (
      <path
        d="M23.6 11.5 20 17.5"
        fill="none"
        stroke={PAPER}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    ),
  },
}

type StickerProps = {
  kind: StickerKind
}

/** One inline sticker: aria-hidden, not selectable, box reserved by CSS. */
export default function Sticker({ kind }: StickerProps) {
  const def = DEFS[kind]
  const raw = useId()
  const id = `sticker-${kind}-${raw.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const style = { '--sticker-size': `${def.size}em` } as CSSProperties

  return (
    <span
      className={`sticker sticker--${kind}`}
      style={style}
      data-sticker={kind}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
        <defs>
          <g id={id}>{def.geometry}</g>
        </defs>
        <g transform={`rotate(${def.tilt} 24 24)`}>
          <use
            href={`#${id}`}
            fill="none"
            stroke={PAPER}
            strokeWidth="6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <use
            href={`#${id}`}
            fill={def.color}
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {def.details}
        </g>
      </svg>
    </span>
  )
}
