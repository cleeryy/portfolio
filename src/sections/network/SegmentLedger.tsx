import { useLang } from '../../lib/i18n'
import type { Segment, SegmentId } from '../../content/inventory'
import { site } from '../../content/site'

type SegmentLedgerProps = {
  rows: Segment[]
  selected: SegmentId | null
  onSelect: (id: SegmentId) => void
  interactive: boolean
}

/**
 * The ledger of eight segments: name, VLAN, guests, services, exposed.
 * On a wide sheet each row is a real button sharing its selection with the
 * operation chips; on a phone the rows print as plain ledger lines — nothing
 * is hover-only and nothing is lost.
 */
export default function SegmentLedger({ rows, selected, onSelect, interactive }: SegmentLedgerProps) {
  const { pick } = useLang()
  const copy = site.network.ledger

  return (
    <div className="ledger" data-reveal-instrument="">
      <p className="label ledger__title">{pick(copy.title)}</p>

      <div className="ledger__cols label" aria-hidden="true">
        <span>{pick(copy.head.segment)}</span>
        <span>{pick(copy.head.vlan)}</span>
        <span className="ledger__num">{pick(copy.head.guests)}</span>
        <span className="ledger__num">{pick(copy.head.services)}</span>
        <span className="ledger__num">{pick(copy.head.exposed)}</span>
      </div>

      <ul className="ledger__rows">
        {rows.map((row) => {
          const cells = (
            <>
              <span className="ledger__name">{pick(row.name)}</span>
              <span className="ledger__vlan mono">{row.vlan !== null ? row.vlan : '—'}</span>
              <span className="ledger__count mono">{row.guests}</span>
              <span className="ledger__count mono">{row.services}</span>
              <span className="ledger__exposed mono">{row.exposed ? pick(copy.yes) : pick(copy.no)}</span>
            </>
          )

          return (
            <li className="ledger__item" key={row.id}>
              {interactive ? (
                <button
                  type="button"
                  className="ledger__row ledger__row--btn"
                  aria-pressed={selected === row.id}
                  onClick={() => onSelect(row.id)}
                >
                  {cells}
                </button>
              ) : (
                <div className="ledger__row">{cells}</div>
              )}
            </li>
          )
        })}
      </ul>

      <p className="ledger__note label">{pick(copy.note)}</p>
      <p className="ledger__foot label">{pick(copy.foot)}</p>
    </div>
  )
}
