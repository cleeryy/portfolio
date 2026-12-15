import { useId } from 'react'
import type { ReactNode } from 'react'
import { FLASH } from '../lib/palette'
import './stickers.css'

/* ============================================================================
   Stickers — eight editorial scrapbook cutouts for the statement (v19)
   ----------------------------------------------------------------------------
   No external image: every piece is an inline SVG cut from one shared kit so
   the eight read as one scrapbook page, not eight cliparts. Two families:

   - four photo scraps: a torn white print border, a duotone halftone scene in
     a flash colour + ink, a printed caption line and colour chip, taped at a
     top corner. Subjects: server rack (blue), shield (red), eye (olive), bug
     (pink).
   - four torn newsprint clippings: off-white fibrous paper with a rough torn
     silhouette, fake text rows, one printed graphic (terminal screen in ink +
     yellow, padlock + red stamp, floppy in ink + cyan, bolt on a yellow block)
     and a strip of masking tape.

   Torn paths come from a seeded LCG, so every cut is deterministic (no layout
   or hydration jitter). The tilt lives inside the SVG group, not on the host
   <span>: the paragraph scrub only transforms the host (opacity / scale / y),
   and reduced motion leaves the host with no transform at all.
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

const INK = '#0e0e0e'
const PAPER = '#f4f3ee'
const NEWS = '#e9e3d3'
const FRAME = '#fbfaf3'
const TAPE = '#f0e4ab'

type StickerIds = {
  /** Halftone ink dot pattern. */
  dots: string
  /** Fine newsprint grain lines. */
  grain: string
  /** Torn silhouette clip for newsprint pieces. */
  clip: string
}

/** Deterministic 0..1 generator: same seed, same torn edge everywhere. */
const SEEDS = new Map<number, () => number>()
function rngFor(seed: number): () => number {
  const cached = SEEDS.get(seed)
  if (cached) return cached
  let state = (seed * 2654435761) >>> 0
  const next = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0xffffffff
  }
  SEEDS.set(seed, next)
  return next
}

/** Jittered rectangle outline: torn edges, corners pinned. */
function tornPath(seed: number, x: number, y: number, w: number, h: number, amp: number): string {
  const rng = rngFor(seed)
  const points: Array<[number, number]> = []
  const edge = (x0: number, y0: number, x1: number, y1: number, steps: number) => {
    const nx = -(y1 - y0)
    const ny = x1 - x0
    const len = Math.hypot(nx, ny) || 1
    for (let i = 0; i < steps; i += 1) {
      const t = i / steps
      const jitter = i === 0 ? 0 : (rng() * 2 - 1) * amp
      points.push([
        x0 + (x1 - x0) * t + (nx / len) * jitter,
        y0 + (y1 - y0) * t + (ny / len) * jitter,
      ])
    }
  }
  edge(x, y, x + w, y, 8)
  edge(x + w, y, x + w, y + h, 6)
  edge(x + w, y + h, x, y + h, 8)
  edge(x, y + h, x, y, 6)
  return `${points
    .map(([px, py], index) => `${index === 0 ? 'M' : 'L'}${px.toFixed(2)} ${py.toFixed(2)}`)
    .join(' ')} Z`
}

/** Fake printed text rows of varied width. */
function textRows(
  seed: number,
  x: number,
  y: number,
  w: number,
  rows: number,
  gap: number,
  h: number,
  opacity: number,
): ReactNode[] {
  const rng = rngFor(seed)
  return Array.from({ length: rows }, (_, index) => {
    const last = index === rows - 1
    const factor = last ? 0.42 + rng() * 0.25 : 0.68 + rng() * 0.32
    return (
      <rect
        key={index}
        x={x}
        y={y + index * gap}
        width={w * factor}
        height={h}
        fill={INK}
        opacity={opacity}
      />
    )
  })
}

type TapeProps = {
  x: number
  y: number
  w: number
  h: number
  rotate: number
}

/** Translucent masking tape strip with pinked ends and a faint sheen. */
function Tape({ x, y, w, h, rotate }: TapeProps) {
  const half = w / 2
  const path = [
    `M${-half} ${-h / 2}`,
    `H${half}`,
    `l-0.9 ${h * 0.28}`,
    `l0.9 ${h * 0.24}`,
    `l-0.8 ${h * 0.48}`,
    `H${-half}`,
    `l0.9 ${-h * 0.25}`,
    `l-0.9 ${-h * 0.25}`,
    `l0.8 ${-h * 0.5}`,
    'Z',
  ].join(' ')
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={path} fill={TAPE} opacity="0.78" />
      <path
        d={`M${-half + 1} ${-h * 0.18} H${half - 1} M${-half + 1} ${h * 0.2} H${half - 1}`}
        stroke={INK}
        strokeWidth="0.45"
        strokeOpacity="0.12"
        fill="none"
      />
      <path
        d={`M${-half + 1} ${-h / 2} H${half - 1}`}
        stroke="#fffdf2"
        strokeWidth="0.5"
        strokeOpacity="0.5"
        fill="none"
      />
    </g>
  )
}

const PHOTO_VIEW = { w: 76, h: 74 }
const CLIP_VIEW = { w: 92, h: 64 }

type PhotoProps = {
  seed: number
  ids: StickerIds
  accent: string
  tape: { x: number; y: number; rotate: number }
  children: ReactNode
}

/** Torn photo print: white border, halftone scene, caption line, tape. */
function Photo({ seed, ids, accent, tape, children }: PhotoProps) {
  const frame = tornPath(seed, 4, 4, 68, 66, 0.85)
  return (
    <>
      <path d={frame} transform="translate(1.6 2.1)" fill={INK} opacity="0.2" />
      <path d={frame} fill={FRAME} />
      <rect x="9" y="9" width="58" height="44" fill={accent} />
      {children}
      <rect x="9" y="9" width="58" height="44" fill={`url(#${ids.dots})`} opacity="0.28" />
      <rect x="10" y="57.4" width="26" height="1.4" fill={INK} opacity="0.55" />
      <rect x="10" y="60.7" width="16" height="1.4" fill={INK} opacity="0.32" />
      <rect x="59" y="57" width="5" height="5" fill={accent} />
      <path d={frame} fill="none" stroke={INK} strokeOpacity="0.14" strokeWidth="0.6" />
      <Tape x={tape.x} y={tape.y} w={24} h={8.2} rotate={tape.rotate} />
    </>
  )
}

type ClippingProps = {
  seed: number
  ids: StickerIds
  tape: { x: number; y: number; rotate: number }
  children: ReactNode
}

/** Torn newsprint clipping: fibrous paper, grain, print, tape. */
function Clipping({ seed, ids, tape, children }: ClippingProps) {
  const p = tornPath(seed, 4, 4, 84, 56, 1.5)
  return (
    <>
      <defs>
        <clipPath id={ids.clip}>
          <path d={p} />
        </clipPath>
      </defs>
      <path d={p} transform="translate(1.6 2.1)" fill={INK} opacity="0.18" />
      <path d={p} fill={NEWS} />
      <g clipPath={`url(#${ids.clip})`}>
        <rect x="4" y="4" width="84" height="56" fill={`url(#${ids.grain})`} />
        {children}
        <path
          d={p}
          fill="none"
          stroke="#fffdf4"
          strokeOpacity="0.5"
          strokeWidth="0.9"
        />
      </g>
      <path d={p} fill="none" stroke={INK} strokeOpacity="0.15" strokeWidth="0.6" />
      <Tape x={tape.x} y={tape.y} w={25} h={8.4} rotate={tape.rotate} />
    </>
  )
}

type StickerDef = {
  tilt: number
  viewW: number
  viewH: number
  render: (ids: StickerIds) => ReactNode
}

const ART: Record<StickerKind, StickerDef> = {
  server: {
    tilt: -5,
    viewW: PHOTO_VIEW.w,
    viewH: PHOTO_VIEW.h,
    render: (ids) => (
      <Photo seed={101} ids={ids} accent={FLASH.blue} tape={{ x: 15, y: 9, rotate: -28 }}>
        <rect x="23" y="13" width="30" height="36" fill={INK} />
        {[17, 27.5, 38].map((y) => (
          <g key={y}>
            <rect x="27" y={y} width="22" height="7" fill={FLASH.blue} />
            <circle cx="31.5" cy={y + 3.5} r="1.4" fill={PAPER} />
            <rect x="36" y={y + 2} width="8" height="0.9" fill={PAPER} opacity="0.85" />
            <rect x="36" y={y + 4.3} width="5" height="0.9" fill={PAPER} opacity="0.6" />
          </g>
        ))}
      </Photo>
    ),
  },
  terminal: {
    tilt: 4,
    viewW: CLIP_VIEW.w,
    viewH: CLIP_VIEW.h,
    render: (ids) => (
      <Clipping seed={202} ids={ids} tape={{ x: 75, y: 9, rotate: 18 }}>
        {textRows(211, 10, 12, 34, 8, 4.5, 1.1, 0.72)}
        <rect x="50" y="12" width="32" height="28" fill={INK} />
        <path
          d="M57 21 L64 26 L57 31"
          fill="none"
          stroke={FLASH.yellow}
          strokeWidth="2.6"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <rect x="67" y="29.6" width="8" height="2.4" fill={PAPER} />
        {textRows(212, 50, 44, 32, 2, 4.2, 1, 0.55)}
      </Clipping>
    ),
  },
  shield: {
    tilt: 5,
    viewW: PHOTO_VIEW.w,
    viewH: PHOTO_VIEW.h,
    render: (ids) => (
      <Photo seed={303} ids={ids} accent={FLASH.red} tape={{ x: 60, y: 9, rotate: 28 }}>
        <path
          d="M38 12 L57 18 V33 C57 43 49 49 38 53 C27 49 19 43 19 33 V18 Z"
          fill={PAPER}
        />
        <path
          d="M29 32 L36 39 L48 25"
          fill="none"
          stroke={INK}
          strokeWidth="3.4"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </Photo>
    ),
  },
  lock: {
    tilt: -4,
    viewW: CLIP_VIEW.w,
    viewH: CLIP_VIEW.h,
    render: (ids) => (
      <Clipping seed={404} ids={ids} tape={{ x: 16, y: 9, rotate: -24 }}>
        {textRows(411, 10, 12, 38, 9, 4.6, 1.05, 0.72)}
        <rect x="56" y="11.5" width="25" height="5" fill={FLASH.yellow} />
        <rect x="57" y="20.3" width="22" height="1.1" fill={INK} opacity="0.55" />
        <path
          d="M62 33 V27.5 C62 21 74 21 74 27.5 V33"
          fill="none"
          stroke={INK}
          strokeWidth="3.4"
        />
        <rect x="58" y="33" width="20" height="15" fill={INK} />
        <circle cx="68" cy="39" r="2.1" fill={PAPER} />
        <rect x="67" y="40.2" width="2" height="4.6" fill={PAPER} />
        <g transform="rotate(-12 20 48)">
          <circle cx="20" cy="48" r="5.4" fill="none" stroke={FLASH.red} strokeWidth="1.8" />
          <circle cx="20" cy="48" r="2" fill={FLASH.red} />
        </g>
      </Clipping>
    ),
  },
  eye: {
    tilt: 6,
    viewW: PHOTO_VIEW.w,
    viewH: PHOTO_VIEW.h,
    render: (ids) => (
      <Photo seed={505} ids={ids} accent={FLASH.olive} tape={{ x: 16, y: 9, rotate: -20 }}>
        <path d="M12 31 Q38 15 64 31 Q38 47 12 31 Z" fill={PAPER} />
        <circle cx="38" cy="31" r="7.5" fill={INK} />
        <circle cx="41.5" cy="27.4" r="2.1" fill={PAPER} />
      </Photo>
    ),
  },
  disk: {
    tilt: -5,
    viewW: CLIP_VIEW.w,
    viewH: CLIP_VIEW.h,
    render: (ids) => (
      <Clipping seed={606} ids={ids} tape={{ x: 75, y: 9, rotate: -20 }}>
        <path d="M10 12 H29 L35 18 V42 H10 Z" fill={INK} />
        <rect x="20" y="12.5" width="10" height="8" fill={FLASH.cyan} />
        <rect x="14" y="25" width="17" height="12" fill={PAPER} />
        <rect x="16" y="28" width="12" height="1.2" fill={INK} opacity="0.6" />
        <rect x="16" y="31.2" width="9" height="1.2" fill={INK} opacity="0.42" />
        <rect x="41" y="11" width="20" height="2.6" fill={FLASH.cyan} />
        {textRows(611, 41, 17, 41, 9, 4.2, 1.05, 0.7)}
      </Clipping>
    ),
  },
  bug: {
    tilt: -7,
    viewW: PHOTO_VIEW.w,
    viewH: PHOTO_VIEW.h,
    render: (ids) => (
      <Photo seed={707} ids={ids} accent={FLASH.pink} tape={{ x: 60, y: 9, rotate: 22 }}>
        <path
          d="M28 26 L18 21 M27 33 L17 33 M28 40 L18 45 M48 26 L58 21 M49 33 L59 33 M48 40 L58 45"
          fill="none"
          stroke={INK}
          strokeWidth="2.2"
          strokeLinecap="square"
        />
        <ellipse cx="38" cy="34" rx="9.5" ry="12.5" fill={INK} />
        <circle cx="38" cy="19.5" r="5" fill={INK} />
        <path
          d="M35 16 L31 11 M41 16 L45 11"
          fill="none"
          stroke={INK}
          strokeWidth="1.8"
          strokeLinecap="square"
        />
      </Photo>
    ),
  },
  bolt: {
    tilt: 6,
    viewW: CLIP_VIEW.w,
    viewH: CLIP_VIEW.h,
    render: (ids) => (
      <Clipping seed={808} ids={ids} tape={{ x: 15, y: 9, rotate: 24 }}>
        {textRows(811, 10, 12, 34, 8, 4.5, 1.1, 0.72)}
        <rect x="52" y="11" width="27" height="33" fill={FLASH.yellow} />
        <path d="M67 13 L54 29 H62.5 L59 44 L75 26 H66.5 Z" fill={INK} />
        {textRows(812, 52, 48, 27, 2, 4.2, 1, 0.5)}
      </Clipping>
    ),
  },
}

type StickerProps = {
  kind: StickerKind
}

/** One inline scrapbook cutout: aria-hidden, not selectable, box reserved. */
export default function Sticker({ kind }: StickerProps) {
  const def = ART[kind]
  const raw = useId()
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, '')
  const ids: StickerIds = {
    dots: `sticker-dots-${uid}`,
    grain: `sticker-grain-${uid}`,
    clip: `sticker-clip-${uid}`,
  }
  const cx = def.viewW / 2
  const cy = def.viewH / 2

  return (
    <span className={`sticker sticker--${kind}`} data-sticker={kind} aria-hidden="true">
      <svg viewBox={`0 0 ${def.viewW} ${def.viewH}`} aria-hidden="true" focusable="false">
        <defs>
          <pattern
            id={ids.dots}
            width="3.1"
            height="3.1"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(24)"
          >
            <circle cx="1" cy="1" r="0.78" fill={INK} />
          </pattern>
          <pattern id={ids.grain} width="7" height="2.8" patternUnits="userSpaceOnUse">
            <rect width="7" height="0.55" fill={INK} opacity="0.055" />
          </pattern>
        </defs>
        <g transform={`rotate(${def.tilt} ${cx} ${cy})`}>{def.render(ids)}</g>
      </svg>
    </span>
  )
}
