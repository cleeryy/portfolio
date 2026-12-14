import { useLang } from '../../lib/i18n'
import type { Segment, SegmentId } from '../../content/inventory'

type SegmentChipProps = {
  segment: Segment
  selected: boolean
  onSelect: (id: SegmentId) => void
}

/**
 * The same segment control as a ledger row, printed as an operation chip.
 * One state, two placements: both carry `aria-pressed` and toggle the same
 * selection.
 */
export default function SegmentChip({ segment, selected, onSelect }: SegmentChipProps) {
  const { pick } = useLang()

  return (
    <button
      type="button"
      className="seg-chip"
      aria-pressed={selected}
      onClick={() => onSelect(segment.id)}
    >
      <span className="seg-chip__mark" aria-hidden="true" />
      <span>{pick(segment.name)}</span>
    </button>
  )
}
