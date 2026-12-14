import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import type { BeforeAfter, Door, Node, Segment, SegmentId } from '../../content/inventory'
import './network.css'

/* ============================================================================
   NetworkMap — the segmentation drawing, generated from inventory.ts
   ----------------------------------------------------------------------------
   No collector SVG, no WebGL: one hand-built SVG from the inventory rows.

   Top: the four doors feeding a single bus. Left: the cluster `home`, two node
   boxes. Right: eight segment bands with one dot per guest (53 points in all).
   Bottom-left: the flat `vmbr0` block that holds the 49 moved guests before
   the VLAN migration.

   The toggle moves the 49 moved points between two positions — each point's
   before offset is held in two CSS variables, the transform runs 640 ms with
   a 6 ms per-point delay, and nothing is allocated per frame. The 4 unmoved
   guests stay where they sit. Selecting a segment lights its band and drops
   the others to 25 % in 280 ms.

   The graphic is a figure: all words and values live in the ledger, and the
   map names only the 8 segments, the 4 doors and the 2 nodes.
   ========================================================================== */

type NetworkMapProps = {
  segments: Segment[]
  doors: Door[]
  nodes: Node[]
  cluster: string
  quorum: string
  beforeAfter: BeforeAfter
  phase: 'before' | 'after'
  selected: SegmentId | null
  mapTitle: string
  mapNote: string
  groupLabels: { nodes: string; doors: string; segments: string }
  beforeBlockLabel: string
}

/* Geometry (user units; viewBox 640 × 452). */
const VIEW_W = 640
const VIEW_H = 452
const PAD = 8
const DOOR_Y = 18
const DOOR_H = 30
const BUS_Y = 56
const SPINE_X = 176
const BAND_X = 188
const BAND_W = 444
const BAND_H = 42
const BAND_GAP = 4
const BAND_TOP = 78
const DOT_PITCH = 5.5
const DOT_R = 2.2
const FLAT_X = 8
const FLAT_Y = 178
const FLAT_W = 156
const FLAT_H = 160
const FLAT_COLS = 7
const FLAT_PITCH = 16
const FLAT_START_X = 38
const FLAT_START_Y = 232
const FLAT_R = 2.5
const NODE_X = 8
const NODE_W = 156
const NODE_H = 36

type Point = {
  key: string
  cx: number
  cy: number
  index: number
  moved: boolean
  mx: number
  my: number
}

function bandY(index: number): number {
  return BAND_TOP + index * (BAND_H + BAND_GAP)
}

function buildPoints(segments: Segment[], beforeAfter: BeforeAfter): Point[] {
  const movedShares = new Map<SegmentId, number>()
  for (const share of beforeAfter.after.distribution) movedShares.set(share.segment, share.guests)

  const points: Point[] = []
  let index = 0
  let movedIndex = 0

  segments.forEach((segment, bandIndex) => {
    const y = bandY(bandIndex)
    const share = movedShares.get(segment.id) ?? 0
    for (let j = 0; j < segment.guests; j += 1) {
      const cx = BAND_X + 10 + j * DOT_PITCH
      const cy = y + BAND_H - 12
      const moved = j < share
      let mx = 0
      let my = 0
      if (moved) {
        const col = movedIndex % FLAT_COLS
        const row = Math.floor(movedIndex / FLAT_COLS)
        const bx = FLAT_START_X + col * FLAT_PITCH
        const by = FLAT_START_Y + row * FLAT_PITCH
        mx = bx - cx
        my = by - cy
        movedIndex += 1
      }
      points.push({
        key: `${segment.id}-${j}`,
        cx,
        cy,
        index,
        moved,
        mx,
        my,
      })
      index += 1
    }
  })

  return points
}

export default function NetworkMap({
  segments,
  doors,
  nodes,
  cluster,
  quorum,
  beforeAfter,
  phase,
  selected,
  mapTitle,
  mapNote,
  groupLabels,
  beforeBlockLabel,
}: NetworkMapProps) {
  const { pick } = useLang()
  const points = buildPoints(segments, beforeAfter)
  const movedBySegment = new Map<SegmentId, number>()
  for (const share of beforeAfter.after.distribution) movedBySegment.set(share.segment, share.guests)
  const doorGap = 8
  const doorW = (VIEW_W - PAD * 2 - doorGap * (doors.length - 1)) / Math.max(1, doors.length)
  const movedCount = beforeAfter.moved

  return (
    <svg
      className="map"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={`${mapTitle} — ${mapNote}`}
      data-phase={phase}
      data-selected={selected ?? undefined}
    >
      <g className="map__frame" aria-hidden="true">
        {/* Doors row */}
        <text className="map__group-label" x={PAD} y={12}>
          {groupLabels.doors}
        </text>
        {doors.map((door, i) => {
          const x = PAD + i * (doorW + doorGap)
          const cx = x + doorW / 2
          return (
            <g key={door.id}>
              <line className="map__line" x1={cx} y1={DOOR_Y + DOOR_H} x2={cx} y2={BUS_Y} />
              <rect className="map__box" x={x} y={DOOR_Y} width={doorW} height={DOOR_H} />
              <text className="map__door-name" x={cx} y={DOOR_Y + DOOR_H / 2 + 4} textAnchor="middle">
                {pick(door.name)}
              </text>
            </g>
          )
        })}
        <line className="map__line map__line--strong" x1={PAD} y1={BUS_Y} x2={VIEW_W - PAD} y2={BUS_Y} />
        <line
          className="map__line map__line--strong"
          x1={SPINE_X}
          y1={BUS_Y}
          x2={SPINE_X}
          y2={bandY(segments.length - 1) + BAND_H}
        />

        {/* Cluster and nodes */}
        <text className="map__group-label" x={NODE_X} y={72}>
          {groupLabels.nodes}
        </text>
        <text className="map__cluster" x={NODE_X + NODE_W} y={72} textAnchor="end">
          {`${cluster} · ${quorum}`}
        </text>
        {nodes.map((node, i) => {
          const y = 78 + i * (NODE_H + 6)
          return (
            <g key={node.id}>
              <line className="map__line" x1={NODE_X + NODE_W} y1={y + NODE_H / 2} x2={SPINE_X} y2={y + NODE_H / 2} />
              <rect className="map__box" x={NODE_X} y={y} width={NODE_W} height={NODE_H} />
              <text className="map__node-name" x={NODE_X + 8} y={y + 15}>
                {node.id}
              </text>
              <text className="map__mono map__node-spec" x={NODE_X + 8} y={y + 29}>
                {`${node.ramGb} ${pick({ en: 'GB', fr: 'Go' })} · ${node.threads} threads`}
              </text>
            </g>
          )
        })}

        {/* Segment stack label */}
        <text className="map__group-label" x={BAND_X} y={72}>
          {groupLabels.segments}
        </text>
        <line
          className="map__line map__line--strong"
          x1={SPINE_X}
          y1={BUS_Y}
          x2={SPINE_X}
          y2={bandY(segments.length - 1) + BAND_H}
        />

        {/* Flat block (before state) */}
        <g className="map__flat">
          <rect className="map__flat-box" x={FLAT_X} y={FLAT_Y} width={FLAT_W} height={FLAT_H} />
          <line className="map__line" x1={FLAT_X + FLAT_W} y1={FLAT_Y + 72} x2={SPINE_X} y2={FLAT_Y + 72} />
          <text className="map__node-name" x={FLAT_X + 8} y={FLAT_Y + 18}>
            {beforeBlockLabel}
          </text>
          <text className="map__mono map__flat-count" x={FLAT_X + FLAT_W - 8} y={FLAT_Y + 18} textAnchor="end">
            {movedCount}
          </text>
          <text className="map__mono map__flat-label" x={FLAT_X + 8} y={FLAT_Y + 32}>
            {pick(beforeAfter.before.label)}
          </text>
        </g>
      </g>

      {/* Segment bands and their points */}
      {segments.map((segment, i) => {
        const y = bandY(i)
        const isSelected = selected === segment.id
        const bandPoints = points.filter((point) => point.key.startsWith(`${segment.id}-`))
        const shownGuests =
          phase === 'before' ? segment.guests - (movedBySegment.get(segment.id) ?? 0) : segment.guests
        return (
          <g
            key={segment.id}
            className="map__band"
            data-segment={segment.id}
            data-selected={isSelected ? 'true' : undefined}
          >
            <line className="map__line" x1={SPINE_X} y1={y + BAND_H / 2} x2={BAND_X} y2={y + BAND_H / 2} />
            <rect className="map__band-box" x={BAND_X} y={y} width={BAND_W} height={BAND_H} />
            <text className="map__band-name" x={BAND_X + 10} y={y + 17}>
              {pick(segment.name)}
            </text>
            <text className="map__mono map__band-vlan" x={BAND_X + BAND_W - 76} y={y + 16} textAnchor="end">
              {segment.vlan !== null ? `VLAN ${segment.vlan}` : '—'}
            </text>
            <text className="map__mono map__band-guests" x={BAND_X + BAND_W - 10} y={y + 16} textAnchor="end">
              {shownGuests}
            </text>
            {bandPoints.map((point) => {
              const style = point.moved
                ? ({
                    '--mx': `${point.mx.toFixed(2)}px`,
                    '--my': `${point.my.toFixed(2)}px`,
                    '--i': point.index,
                  } as CSSProperties)
                : undefined
              return (
                <circle
                  key={point.key}
                  className={point.moved ? 'map__pt map__pt--moved' : 'map__pt'}
                  cx={point.cx}
                  cy={point.cy}
                  r={point.moved ? DOT_R : FLAT_R - 0.3}
                  style={style}
                />
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
