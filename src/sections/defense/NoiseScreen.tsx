import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import { bayerRanks } from '../../chrome/bayer'
import { ui } from '../../ui/copy'

/* ============================================================================
   NoiseScreen — the 10×10 crible (100 cells, 1 cell = 147 alerts)
   ----------------------------------------------------------------------------
   100 cells = 14 700 alerts; filtering turns off 80 cells so 2 940 remain
   (20 printed cells). Bayer 8×8 ranks choose the survivors (dispersed
   halftone) and pace the exit (--delay). Reduced motion makes it instant.
   The screen is the toggle button; the live value lives in the chapter.
   ========================================================================== */

const NOISE = inventory.security.defense.noise
const CELL_COUNT = 100
const COLS = 10
const REMAIN = Math.max(1, Math.round((NOISE.after / NOISE.before) * CELL_COUNT))
const DROP = Math.max(0, CELL_COUNT - REMAIN)
const PER_CELL = Math.round(NOISE.before / CELL_COUNT)

type Cell = {
  index: number
  off: boolean
  delayMs: number
}

function buildCells(): Cell[] {
  const ranks = bayerRanks()
  const size = ranks.length
  const side = Math.round(Math.sqrt(size))

  const ranked = Array.from({ length: CELL_COUNT }, (_, index) => {
    const col = index % COLS
    const row = Math.floor(index / COLS)
    const rank = ranks[(row % side) * side + (col % side)]
    return { index, rank, key: rank * 1000 + index }
  })

  ranked.sort((a, b) => b.key - a.key)
  const offSet = new Map<number, number>()
  for (let i = 0; i < DROP; i += 1) offSet.set(ranked[i].index, ranked[i].rank)

  return Array.from({ length: CELL_COUNT }, (_, index) => ({
    index,
    off: offSet.has(index),
    delayMs: (offSet.get(index) ?? 0) * 6,
  }))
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
        data-press=""
        onClick={onToggle}
      >
        <span
          className="crible"
          data-filtered={filtered ? 'true' : 'false'}
          aria-hidden="true"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {CELLS.map((cell) => (
            <span
              key={cell.index}
              className={cell.off ? 'crible__cell crible__cell--off' : 'crible__cell'}
              style={{ '--delay': `${cell.delayMs}ms` } as CSSProperties}
            />
          ))}
        </span>
        <span className="crible__hint" aria-hidden="true">
          {filtered ? pick(ui.cribleAll) : pick(ui.cribleFilter)}
        </span>
      </button>

      <p className="crible__legend label">{`${pick(ui.oneCell)} = ${PER_CELL} ${pick(ui.alerte)}`}</p>
    </div>
  )
}
