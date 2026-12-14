import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import { bayerRanks } from '../../chrome/bayer'
import { ui } from '../../ui/copy'
import './security.css'

/* ============================================================================
   NoiseScreen — the crible
   ----------------------------------------------------------------------------
   The SIEM noise printed on the sheet's own Bayer screen. 100 cells, one cell
   = 147 alerts: the full screen is 14 700 alerts; filtering turns off 80 cells
   so 2 940 remain (20 printed cells).

   Which cells go off is decided by `bayer.ts` ranks, so the 20 survivors are
   a dispersed halftone, not a left-aligned row. The 80 cells leave in four
   bands of 20, 60 ms apart, 100 ms per cell: 280 ms in all. Reduced motion
   makes the change instantly.

   The screen is the toggle itself: a real button with `aria-pressed`, 44px+
   target. Its cells are decoration; the live value is announced by the
   chapter's `aria-live` readout.
   ========================================================================== */

const NOISE = inventory.security.defense.noise
const COLS = Math.max(1, Math.round(Math.sqrt(NOISE.cells)))
const REMAIN = Math.max(1, Math.round(NOISE.after / NOISE.perCell))
const DROP = Math.max(0, NOISE.cells - REMAIN)
const BANDS = 4
const PER_BAND = Math.max(1, Math.ceil(DROP / BANDS))

type Cell = {
  index: number
  off: boolean
  band: number
}

function buildCells(): Cell[] {
  const ranks = bayerRanks()
  const size = ranks.length
  const side = Math.round(Math.sqrt(size))

  const ranked = Array.from({ length: NOISE.cells }, (_, index) => {
    const col = index % COLS
    const row = Math.floor(index / COLS)
    const rank = ranks[(row % side) * side + (col % side)]
    return { index, key: rank * 1000 + index }
  })

  ranked.sort((a, b) => b.key - a.key)
  const bandByIndex = new Map<number, number>()
  for (let i = 0; i < DROP; i += 1) {
    bandByIndex.set(ranked[i].index, Math.min(BANDS - 1, Math.floor(i / PER_BAND)))
  }

  return Array.from({ length: NOISE.cells }, (_, index) => {
    const band = bandByIndex.get(index)
    return band === undefined ? { index, off: false, band: 0 } : { index, off: true, band }
  })
}

const CELLS = buildCells()

type NoiseScreenProps = {
  filtered: boolean
  onToggle: () => void
}

export default function NoiseScreen({ filtered, onToggle }: NoiseScreenProps) {
  const { pick } = useLang()

  return (
    <div className="noise">
      <button
        type="button"
        className="crible-btn"
        aria-pressed={filtered}
        aria-label={pick(ui.cribleLabel)}
        onClick={onToggle}
      >
        <span
          className="crible"
          data-filtered={filtered ? 'true' : 'false'}
          aria-hidden="true"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {CELLS.map((cell) => {
            const style = cell.off ? ({ '--band': cell.band } as CSSProperties) : undefined
            return (
              <span
                key={cell.index}
                className={cell.off ? 'crible__cell crible__cell--off' : 'crible__cell'}
                style={style}
              />
            )
          })}
        </span>
        <span className="crible__hint label" aria-hidden="true">
          {filtered ? pick(ui.cribleAll) : pick(ui.cribleFilter)}
        </span>
      </button>

      <p className="crible__legend label">
        {`${pick(ui.oneCell)} = ${NOISE.perCell} ${pick(ui.alerte)}`}
      </p>
    </div>
  )
}
