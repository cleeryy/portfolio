import { useLang } from '../../lib/i18n'
import type { Operation, Segment, SegmentId } from '../../content/inventory'
import { site } from '../../content/site'
import SegmentChip from './SegmentChip'

type OpLogProps = {
  operations: Operation[]
  segments: Segment[]
  selected: SegmentId | null
  onSelect: (id: SegmentId) => void
  interactive: boolean
}

/**
 * The three dated operations: date (mono, col 1), name, result, lesson,
 * scope chips. Only the VLAN migration carries a before/after state; the two
 * others claim no graphic state.
 */
export default function OpLog({ operations, segments, selected, onSelect, interactive }: OpLogProps) {
  const { pick } = useLang()
  const toggle = site.network.toggle

  return (
    <div className="ops" data-reveal-block="">
      <p className="ops__intro">{pick(site.network.opsIntro)}</p>

      <ol className="ops__list">
        {operations.map((op) => (
          <li className="op" key={op.date}>
            <p className="op__date mono">{op.date}</p>
            <div className="op__body">
              <p className="op__title">{pick(op.title)}</p>
              <p className="op__result">{pick(op.body)}</p>
              <p className="op__lesson">{pick(op.lesson)}</p>

              {op.beforeAfter ? (
                <p className="op__states label">
                  {`${pick(toggle.before)} : ${pick(op.beforeAfter.before.label)} (${op.beforeAfter.before.guests})`}
                  {' → '}
                  {`${pick(toggle.after)} : ${pick(op.beforeAfter.after.label)} (${op.beforeAfter.after.guests})`}
                </p>
              ) : null}

              <div className="op__scope">
                {op.scope.map((id) => {
                  const segment = segments.find((row) => row.id === id)
                  if (!segment) return null
                  return interactive ? (
                    <SegmentChip key={id} segment={segment} selected={selected === id} onSelect={onSelect} />
                  ) : (
                    <span className="op__scope-name label" key={id}>
                      {pick(segment.name)}
                    </span>
                  )
                })}
              </div>
            </div>
          </li>
        ))}
      </ol>

      <p className="ops__backup mono">{pick(site.network.backup)}</p>
    </div>
  )
}
