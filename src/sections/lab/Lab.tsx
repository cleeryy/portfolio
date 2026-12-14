import { useId, useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import type { SegmentId } from '../../content/inventory'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { FLASH, SEGMENT_COLORS } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import NetworkMap from './NetworkMap'
import ChapterFoot from '../../chrome/ChapterFoot'
import './lab.css'

/* ============================================================================
   Lab — chapter 02, Work-index stage
   ----------------------------------------------------------------------------
   Left: hosts + the four readings. Centre: NetworkMap in a 330×420 frame on
   natural paper. Right: the 8-segment index; hover/focus/tap a row updates
   the map band and the live readout. Default selection: prod.
   ========================================================================== */

const SEGMENTS = inventory.segments.rows
const DOORS = inventory.doors.rows
const NODES = inventory.nodes.members
const DEFAULT_SEGMENT: SegmentId = 'prod'

function countLabel(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`
}

export default function Lab() {
  const { pick } = useLang()
  const [selected, setSelected] = useState<SegmentId>(DEFAULT_SEGMENT)
  const readoutId = useId()

  const selectedRow = SEGMENTS.find((segment) => segment.id === selected) ?? SEGMENTS[0]
  const vlanPart = selectedRow.vlan !== null ? `VLAN ${selectedRow.vlan} · ` : ''
  const readout = [
    pick(selectedRow.name),
    `${vlanPart}${countLabel(selectedRow.guests, pick(ui.guestOne), pick(ui.guestsPlural))}`,
    countLabel(selectedRow.services, pick(ui.serviceOne), pick(ui.servicesPlural)),
  ].join(' · ')

  const label = site.lab.title ? pick(site.lab.title) : ''

  return (
    <section className="chapter lab" id="lab" aria-labelledby="lab-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label"><span aria-hidden="true">(</span>
            {label}
            <span aria-hidden="true">)</span></Reveal>
        <ChapterTitle id="lab-title" text={pick(site.lab.title)} />
        <Reveal as="div" block delay={0.14} className="chapter__lead"><p data-color-scramble>{pick(site.lab.lead)}</p></Reveal>
      </div>

      <div className="lab__stage">
        <div className="lab__side">
          <Reveal as="div" block delay={0.18}>
            <p className="lab__hosts">{pick(site.lab.hosts)}</p>
          </Reveal>
          <dl className="lab__numbers" data-color-scramble>
            {site.lab.numbers.map((reading, index) => (
              <div className="lab__number" key={pick(reading.label)} style={{ '--d': `${0.2 + index * 0.04}s` } as CSSProperties}>
                <dt className="label">{pick(reading.label)}</dt>
                <dd>
                  <span className="lab__value">{reading.value}</span>
                  <span className="lab__note">{pick(reading.note)}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <figure className="lab__figure">
          <div className="lab__cover">
            <NetworkMap
              segments={SEGMENTS}
              doors={DOORS}
              nodes={NODES}
              cluster={inventory.nodes.cluster}
              quorum={inventory.nodes.quorum}
              selected={selected}
              title={pick(site.lab.map.title)}
              note={pick(site.lab.map.note)}
            />
          </div>
          <figcaption className="lab__caption">
            <span className="label">{pick(site.lab.map.title)}</span>
            <span className="lab__legend label">
              {pick(site.lab.map.legend.nodes)} · {pick(site.lab.map.legend.doors)} ·{' '}
              {pick(site.lab.map.legend.segments)}
            </span>
          </figcaption>
        </figure>

        <div className="lab__panel">
          <ul className="lab__index" aria-label={pick(ui.mapFigure)}>
            {SEGMENTS.map((segment, index) => {
              const active = segment.id === selected
              const accent = FLASH[SEGMENT_COLORS[segment.id] ?? 'blue']
              return (
                <li key={segment.id}>
                  <button
                    type="button"
                    className={active ? 'seg-row is-active' : 'seg-row'}
                    aria-pressed={active}
                    data-press=""
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch') setSelected(segment.id)
                    }}
                    onFocus={() => setSelected(segment.id)}
                    onClick={() => setSelected(segment.id)}
                  >
                    <span className="seg-row__index serif">{String(index + 1).padStart(2, '0')}</span>
                    <span
                      className="seg-row__glyph"
                      aria-hidden="true"
                      style={{ '--glyph': accent } as CSSProperties}
                    />
                    <span className="seg-row__name">{pick(segment.name)}</span>
                    <span className="seg-row__meta serif">
                      {countLabel(segment.guests, pick(ui.guestOne), pick(ui.guestsPlural))}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <p className="lab__readout" id={readoutId} aria-live="polite" aria-atomic="true">
            {readout}
          </p>
        </div>
      </div>

      <ChapterFoot chapter="lab" source={pick(site.lab.source)} />
    </section>
  )
}
