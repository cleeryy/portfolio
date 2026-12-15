import { useId } from 'react'
import { useLang } from '../lib/i18n'
import type { Project } from '../content/inventory'
import './poster.css'

/* ============================================================================
   ProjectPoster — one editorial poster per project (v21)
   ----------------------------------------------------------------------------
   Four 330×420 in-code posters, one per plate, replacing the old dot-grid
   seal. The series shares a paper ground, a top strip (stack + year) and a
   bottom strip (release + status), plus one accent from the flash palette
   and a halftone ink dot pattern. Inside that frame each project gets its own
   Swiss composition:

   - ludex (blue): a cropped halftone disc and three shelf rules over huge type.
   - fleett (pink): a pink field with a chevron formation and italic "agents".
   - calque (yellow): overlapping layers, an outlined offset sheet, and a
     translucent tracing sheet laid over the block.
   - cipherbot (olive): a cipher dial (halftone, tick ring, square pupil)
     behind a stacked "cipher" / serif italic "bot".

   Everything is inline SVG + CSS: no images, no random, no clock. The
   surrounding cover keeps its swap bounce; the mobile tab thumb shows the
   same poster at the same ratio.
   ========================================================================== */

const ACCENT_CLASS: Record<string, string> = {
  ludex: 'blue',
  fleett: 'pink',
  calque: 'yellow',
  cipherbot: 'olive',
}

type ProjectPosterProps = {
  project: Project
}

export default function ProjectPoster({ project }: ProjectPosterProps) {
  const { pick } = useLang()
  const raw = useId()
  const uid = raw.replace(/[^a-zA-Z0-9_-]/g, '')
  const slug = project.slug
  const accentKey = ACCENT_CLASS[slug] ?? 'blue'
  const stack = project.stack.join(' · ').toUpperCase()
  const release = project.release?.version ?? ''
  const status = pick(project.status)
  const dotsInk = `poster-dots-ink-${uid}`
  const dotsPaper = `poster-dots-paper-${uid}`

  const cipherTicks = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * Math.PI * 2
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const outer = 98
    const inner = i % 3 === 0 ? 85 : 90
    return {
      x1: 244 + cos * inner,
      y1: 140 + sin * inner,
      x2: 244 + cos * outer,
      y2: 140 + sin * outer,
      strong: i % 3 === 0,
    }
  })

  return (
    <svg
      className={`poster poster--${slug} poster--accent-${accentKey}`}
      viewBox="0 0 330 420"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern
          id={dotsInk}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <circle className="poster__dot-ink" cx="1.1" cy="1.1" r="0.95" />
        </pattern>
        <pattern
          id={dotsPaper}
          width="4.6"
          height="4.6"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(24)"
        >
          <circle className="poster__dot-paper" cx="1.2" cy="1.2" r="1.02" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="330" height="420" className="p-paper" />

      {slug === 'ludex' && (
        <g>
          <circle cx="252" cy="152" r="102" className="p-accent" />
          <circle cx="252" cy="152" r="102" fill={`url(#${dotsInk})`} opacity="0.5" />
          <circle cx="252" cy="152" r="72" className="p-stroke-paper" strokeWidth="1.5" opacity="0.55" />
          <circle cx="252" cy="152" r="38" className="p-stroke-ink" strokeWidth="1.2" opacity="0.45" />
          <g className="p-ink">
            <rect x="18" y="72" width="48" height="6" />
            <rect x="18" y="84" width="30" height="6" />
            <rect x="18" y="96" width="40" height="6" />
          </g>
          <rect x="18" y="114" width="14" height="14" className="p-accent" />
          <text x="14" y="356" className="poster__name p-ink" fontSize="112">
            ludex
          </text>
        </g>
      )}

      {slug === 'fleett' && (
        <g>
          <rect x="0" y="58" width="330" height="152" className="p-accent" />
          <rect x="0" y="58" width="330" height="152" fill={`url(#${dotsInk})`} opacity="0.32" />
          {Array.from({ length: 4 }, (_, row) =>
            Array.from({ length: 5 }, (_, col) => {
              const x = 24 + col * 42 + row * 15
              const y = 82 + row * 31
              return (
                <path
                  key={`${row}-${col}`}
                  d={`M${x} ${y} l10 7 l-10 7`}
                  className="p-stroke-ink"
                  strokeWidth="2.4"
                  strokeLinecap="square"
                  strokeLinejoin="miter"
                />
              )
            }),
          )}
          <text x="312" y="260" textAnchor="end" className="poster__serif p-ink" fontSize="52">
            agents
          </text>
          <text x="14" y="364" className="poster__name p-ink" fontSize="116">
            fleett
          </text>
        </g>
      )}

      {slug === 'calque' && (
        <g>
          <rect x="104" y="54" width="204" height="204" className="p-accent" />
          <rect x="104" y="54" width="204" height="204" fill={`url(#${dotsInk})`} opacity="0.28" />
          <rect x="74" y="86" width="204" height="204" className="p-stroke-ink" strokeWidth="1.5" />
          <g transform="rotate(-7 246 190)">
            <rect x="186" y="72" width="128" height="236" className="p-accent" opacity="0.55" />
            <rect x="186" y="72" width="128" height="236" className="p-stroke-ink" strokeWidth="1" opacity="0.5" />
          </g>
          <g>
            {Array.from({ length: 4 }, (_, row) =>
              Array.from({ length: 4 }, (_, col) => {
                const x = 18 + col * 12
                const y = 58 + row * 12
                const variant = (row + col) % 3
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={x}
                    y={y}
                    width="7"
                    height="7"
                    className={variant === 0 ? 'p-ink' : variant === 1 ? 'p-accent' : 'p-ink'}
                    opacity={variant === 2 ? 0.32 : 1}
                  />
                )
              }),
            )}
          </g>
          <text x="14" y="372" className="poster__name p-ink" fontSize="102">
            calque
          </text>
        </g>
      )}

      {slug === 'cipherbot' && (
        <g>
          <circle cx="244" cy="140" r="108" className="p-accent" />
          <circle cx="244" cy="140" r="108" fill={`url(#${dotsInk})`} opacity="0.45" />
          {cipherTicks.map((tick, i) => (
            <line
              key={i}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              className="p-stroke-ink"
              strokeWidth={tick.strong ? 1.5 : 1}
              opacity={tick.strong ? 0.85 : 0.5}
            />
          ))}
          <circle cx="244" cy="140" r="66" className="p-stroke-ink" strokeWidth="1" opacity="0.5" />
          <circle cx="244" cy="140" r="44" className="p-paper" />
          <circle cx="244" cy="140" r="44" className="p-stroke-ink" strokeWidth="1.4" />
          <rect x="236" y="132" width="16" height="16" className="p-ink" />
          <text x="14" y="306" className="poster__name p-ink" fontSize="96">
            cipher
          </text>
          <text x="12" y="392" className="poster__serif p-ink" fontSize="118">
            bot
          </text>
          <rect x="170" y="374" width="20" height="20" className="p-accent" />
        </g>
      )}

      {/* Shared series chrome: accent square, stack, year, release, status. */}
      <rect x="18" y="18" width="8" height="8" className="p-accent" />
      <text x="32" y="25.6" className="poster__meta p-ink" opacity="0.72">
        {stack}
      </text>
      <text x="312" y="28" textAnchor="end" className="poster__serif p-ink" fontSize="17">
        {project.year}
      </text>
      {release ? (
        <text x="18" y="405" className="poster__meta p-ink" opacity="0.65">
          {release}
        </text>
      ) : null}
      <text x="312" y="405" textAnchor="end" className="poster__serif p-ink" fontSize="16">
        {status}
      </text>
    </svg>
  )
}
