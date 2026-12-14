import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../../lib/i18n'
import { initSectionRig } from '../../lib/reveal'
import { chapterRef } from '../../lib/chapters'
import { inventory } from '../../content/inventory'
import type { SegmentId } from '../../content/inventory'
import { site } from '../../content/site'
import SplitText from '../../ui/SplitText'
import { ui } from '../../ui/copy'
import SourceLine from '../../chrome/SourceLine'
import NetworkMap from './NetworkMap'
import SegmentLedger from './SegmentLedger'
import OpLog from './OpLog'
import './network.css'

const operations = inventory.operations.rows
const migration = operations.find((operation) => operation.beforeAfter)
if (!migration?.beforeAfter) throw new Error('inventory: the migration operation has no before/after state')
const beforeAfter = migration.beforeAfter

const segments = inventory.segments.rows
const doors = inventory.doors.rows
const nodes = inventory.nodes.members

function useMedia(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? true : window.matchMedia(query).matches,
  )

  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/* ============================================================================
   Network — chapter 02, prove segmented operations
   ----------------------------------------------------------------------------
   Left (5 col on wide): the ledger of eight segments and the three dated
   operations. Right (7 col, sticky): the map plate with the AVANT | APRÈS
   toggle, the live readout and the generated SVG.

   One selection state is shared by the ledger rows and the operation chips
   (`aria-pressed`): selecting a segment lights its band, dims the others to
   25 %, and rewrites the readout. The toggle replays the VLAN migration:
   53 points, 49 moved, 4 unmoved.

   On a phone the map comes first, the toggle sits above it, the readout below
   it, then the printed ledger (rows are not buttons) and the operations with
   segments in plain words.
   ========================================================================== */

export default function Network() {
  const { pick } = useLang()
  const rootRef = useRef<HTMLElement | null>(null)
  const wide = useMedia('(min-width: 900px)')
  const [selected, setSelected] = useState<SegmentId | null>(null)
  const [phase, setPhase] = useState<'before' | 'after'>('after')

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const rig = initSectionRig(root)
    return () => rig.dispose()
  }, [])

  /* On a phone the ledger rows are printed, not buttons; the selection is a
     wide-sheet control and reads as empty there. */
  const activeSelected = wide ? selected : null

  const onSelect = (id: SegmentId) => {
    setSelected((previous) => (previous === id ? null : id))
    /* Auditing a segment is a question about the current plan: leave the
       before/after replay so the map and the readout agree. */
    setPhase('after')
  }

  const selectedRow = activeSelected ? segments.find((row) => row.id === activeSelected) : undefined
  const guestWord = (count: number) =>
    count === 1 ? pick(ui.guestOne) : pick(site.network.ledger.head.guests)
  const serviceWord = (count: number) =>
    count === 1 ? pick(ui.serviceOne) : pick(site.network.ledger.head.services)

  let readout = pick(site.network.map.readout)
  if (selectedRow) {
    const parts = [pick(selectedRow.name)]
    if (selectedRow.vlan !== null) parts.push(`VLAN ${selectedRow.vlan}`)
    parts.push(`${selectedRow.guests} ${guestWord(selectedRow.guests)}`)
    parts.push(`${selectedRow.services} ${serviceWord(selectedRow.services)}`)
    readout = parts.join(' · ')
  } else if (phase === 'before') {
    readout = `${pick(beforeAfter.before.label)} · ${beforeAfter.before.guests} ${guestWord(beforeAfter.before.guests)}`
  }

  return (
    <section className="chapter chapter--wide net" id="network" aria-labelledby="network-title" ref={rootRef}>
      <span className="rig-tick" data-rig-tick="" aria-hidden="true" />

      <div className="chapter__inner">
        <header className="chapter__head">
          <p className="chapter__ref label" data-rig-ref="">
            {chapterRef('network')}
          </p>
          <SplitText
            as="h2"
            id="network-title"
            className="chapter__title"
            text={pick(site.network.title)}
          />
          <p className="chapter__lead" data-reveal-block="">
            {pick(site.network.lead)}
          </p>
        </header>

        <div className="net__body">
          <aside className="net__map-col">
            <div className="map-plate" data-reveal-instrument="">
              <div className="map-plate__head">
                <div className="map-plate__titles">
                  <p className="label">{pick(site.network.map.title)}</p>
                  <p className="map-plate__readout mono" aria-live="polite">
                    {readout}
                  </p>
                </div>

                <div className="map-toggle" role="group" aria-label={pick(ui.toggleLabel)}>
                  <button
                    type="button"
                    className="map-toggle__btn"
                    aria-pressed={phase === 'before'}
                    onClick={() => {
                      setPhase('before')
                      setSelected(null)
                    }}
                  >
                    {pick(site.network.toggle.before)}
                  </button>
                  <span className="map-toggle__sep" aria-hidden="true">
                    |
                  </span>
                  <button
                    type="button"
                    className="map-toggle__btn"
                    aria-pressed={phase === 'after'}
                    onClick={() => {
                      setPhase('after')
                      setSelected(null)
                    }}
                  >
                    {pick(site.network.toggle.after)}
                  </button>
                </div>
              </div>

              <NetworkMap
                segments={segments}
                doors={doors}
                nodes={nodes}
                cluster={inventory.nodes.cluster}
                quorum={inventory.nodes.quorum}
                beforeAfter={beforeAfter}
                phase={phase}
                selected={activeSelected}
                mapTitle={pick(site.network.map.title)}
                mapNote={pick(site.network.map.note)}
                groupLabels={{
                  nodes: pick(site.network.map.nodes),
                  doors: pick(site.network.map.doors),
                  segments: pick(site.network.map.segments),
                }}
                beforeBlockLabel={ui.beforeBlock}
              />

              <p className="map-plate__note label">{pick(site.network.map.note)}</p>
            </div>
          </aside>

          <div className="net__text-col">
            <SegmentLedger
              rows={segments}
              selected={activeSelected}
              onSelect={onSelect}
              interactive={wide}
            />
            <OpLog
              operations={operations}
              segments={segments}
              selected={activeSelected}
              onSelect={onSelect}
              interactive={wide}
            />
          </div>
        </div>

        <SourceLine text={pick(site.network.source)} />
      </div>
    </section>
  )
}
