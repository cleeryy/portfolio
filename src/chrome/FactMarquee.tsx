import { useLang } from '../lib/i18n'
import { slashDate } from '../lib/format'
import { inventory } from '../content/inventory'
import { ui } from '../ui/copy'
import './marquee.css'

/**
 * The one fact marquee between Security and Work: every number comes from
 * inventory.ts. Two identical groups, the second `aria-hidden`; 30s linear;
 * stopped (and wrapped) under reduced motion.
 */
export default function FactMarquee() {
  const { pick } = useLang()
  const { counts } = inventory

  const items = [
    `${counts.guests} ${pick(ui.marqueeGuests)}`,
    `${counts.services} ${pick(ui.marqueeServices)}`,
    `${counts.segments} ${pick(ui.marqueeSegments)}`,
    `${counts.doors} ${pick(ui.marqueeDoors)}`,
    `${counts.nodes} ${pick(ui.marqueeNodes)}`,
    `${pick(ui.marqueeRead)} ${slashDate(counts.asOf)}`,
  ]
  const line = `${items.join(' · ')} · `

  return (
    <div className="marquee">
      <div className="marquee__track">
        <span className="marquee__group">{line}</span>
        <span className="marquee__group" aria-hidden="true">
          {line}
        </span>
      </div>
    </div>
  )
}
