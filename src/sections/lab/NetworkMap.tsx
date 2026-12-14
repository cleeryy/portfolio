import { useLang } from '../../lib/i18n'
import type { Door, Node, Segment, SegmentId } from '../../content/inventory'
import { FLASH, SEGMENT_COLORS } from '../../lib/palette'

/* ============================================================================
   NetworkMap — portrait lab map for the 330×420 figure frame
   ----------------------------------------------------------------------------
   Generated from inventory.ts: 4 doors feeding a bus, the cluster `home` with
   its 2 nodes, and the 8 segment bands with one dot per guest (53 in all).
   The selected band takes its segment colour; the others drop to 35%.
   ========================================================================== */

type NetworkMapProps = {
  segments: Segment[]
  doors: Door[]
  nodes: Node[]
  cluster: string
  quorum: string
  selected: SegmentId | null
  title: string
  note: string
}

const VIEW_W = 330
const VIEW_H = 420
const LEFT = 10
const WIDTH = 310
const BAND_TOP = 150
const BAND_H = 29
const BAND_GAP = 4
const DOT_PITCH = 5.2
const PAPER = '#f4f3ee'
const INK = '#0e0e0e'

function bandY(index: number): number {
  return BAND_TOP + index * (BAND_H + BAND_GAP)
}

export default function NetworkMap({
  segments,
  doors,
  nodes,
  cluster,
  quorum,
  selected,
  title,
  note,
}: NetworkMapProps) {
  const { pick } = useLang()
  const doorGap = 5
  const doorW = (WIDTH - doorGap * (doors.length - 1)) / Math.max(1, doors.length)

  return (
    <svg
      className="lab-map"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      role="img"
      aria-label={`${title} — ${note}`}
    >
      {/* Doors */}
      <g aria-hidden="true">
        {doors.map((door, index) => {
          const x = LEFT + index * (doorW + doorGap)
          const cx = x + doorW / 2
          return (
            <g key={door.id}>
              <line x1={cx} y1={36} x2={cx} y2={48} stroke={INK} strokeWidth="1" opacity="0.4" />
              <rect
                x={x}
                y={10}
                width={doorW}
                height={26}
                fill="none"
                stroke={INK}
                strokeWidth="1"
                opacity="0.55"
              />
              <text className="lab-map__door" x={cx} y={26} textAnchor="middle">
                {pick(door.name)}
              </text>
            </g>
          )
        })}

        {/* Bus + spine */}
        <line x1={LEFT} y1={48} x2={LEFT + WIDTH} y2={48} stroke={INK} strokeWidth="1" opacity="0.7" />
        <line x1={160} y1={48} x2={160} y2={BAND_TOP - 4} stroke={INK} strokeWidth="1" opacity="0.7" />

        {/* Nodes */}
        <text className="lab-map__label" x={LEFT} y={59}>
          {`${pick({ en: 'nodes', fr: 'nœuds' })} · ${cluster} ${quorum}`}
        </text>
        {nodes.map((node, index) => {
          const y = 64 + index * 26
          return (
            <g key={node.id}>
              <line x1={150} y1={y + 11} x2={160} y2={y + 11} stroke={INK} strokeWidth="1" opacity="0.5" />
              <rect
                x={LEFT}
                y={y}
                width={140}
                height={22}
                fill="none"
                stroke={INK}
                strokeWidth="1"
                opacity="0.55"
              />
              <text className="lab-map__node" x={LEFT + 7} y={y + 10}>
                {node.id}
              </text>
              <text className="lab-map__spec" x={LEFT + 7} y={y + 19}>
                {`${node.ramGb} ${pick({ en: 'GB', fr: 'Go' })} · ${node.threads}t`}
              </text>
            </g>
          )
        })}

        {/* Segment bands */}
        {segments.map((segment, index) => {
          const y = bandY(index)
          const isSelected = selected === segment.id
          const colorName = SEGMENT_COLORS[segment.id] ?? 'blue'
          const accent = FLASH[colorName]
          const onColor = colorName === 'blue' ? PAPER : INK
          const textColor = isSelected ? onColor : INK
          return (
            <g key={segment.id} opacity={isSelected ? 1 : 0.38}>
              <rect
                x={LEFT}
                y={y}
                width={WIDTH}
                height={BAND_H}
                fill={isSelected ? accent : 'none'}
                stroke={isSelected ? accent : INK}
                strokeWidth="1"
                strokeOpacity={isSelected ? 1 : 0.32}
              />
              <text className="lab-map__band-name" x={LEFT + 8} y={y + 12} fill={textColor}>
                {pick(segment.name)}
              </text>
              <text
                className="lab-map__meta"
                x={LEFT + WIDTH - 8}
                y={y + 12}
                textAnchor="end"
                fill={textColor}
                opacity={isSelected ? 0.85 : 0.65}
              >
                {segment.vlan !== null ? `VLAN ${segment.vlan}` : 'LAN'}
              </text>
              <text
                className="lab-map__meta"
                x={LEFT + WIDTH - 8}
                y={y + 24}
                textAnchor="end"
                fill={textColor}
                opacity={isSelected ? 0.85 : 0.65}
              >
                {segment.guests}
              </text>
              {Array.from({ length: segment.guests }, (_, dotIndex) => (
                <circle
                  key={dotIndex}
                  cx={LEFT + 8 + dotIndex * DOT_PITCH}
                  cy={y + 21}
                  r="1.7"
                  fill={isSelected ? onColor : INK}
                  opacity={isSelected ? 1 : 0.55}
                />
              ))}
            </g>
          )
        })}
      </g>
    </svg>
  )
}
