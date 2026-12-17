import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { useLang } from '../../lib/i18n'
import type { Bi, Lang } from '../../lib/i18n'
import { zones, nodes, placements, flowTypes, flows } from '../../content/infra'
import type { FlowType, InfraFlow, InfraNode, InfraRef, InfraZone, NodeId, ZoneId } from '../../content/infra'
import { services, groups } from '../../content/services'
import type { Service } from '../../content/services'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { FLASH, GROUP_COLORS } from '../../lib/palette'
import type { FlashName } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import ServiceIcon from '../../ui/ServiceIcon'
import ChapterFoot from '../../chrome/ChapterFoot'
import './v2-lab.css'

/* ============================================================================
   V2Lab — chapter 03 on /v2: interactive homelab architecture diagram
   ----------------------------------------------------------------------------
   Built from `content/infra.ts`: six zones in reading order (Internet, Edge,
   Proxmox with pve1 + pve3, VPS, Storage with the two NAS, Toulouse Pi). Nodes
   and zone boxes are framed DOM boxes on paper; the 41 services are 44px chip
   buttons inside their node/zone (ServiceIcon + group square + name).

   Flows: 40 SVG paths drawn from measured anchor boxes (service chips, node
   heads, zone heads) with pair lanes so parallel flows fan out; colour by
   flowTypes tone, low base opacity. Filter chips (Tous + 6 families, counts
   derived from `flows`) keep aria-pressed and set a lens; hovering/focusing a
   service, node or zone isolates its flows and related services; click pins,
   Esc clears. The side panel (sticky, aria-live) shows the active target:
   icon, name, line, group, host placement, exposed state and flow types.
   Reduced motion: no path/ring transitions. Mobile: zones stack, bottom flows
   only when a lens is active.
   ========================================================================== */

type TargetKind = 'service' | 'node' | 'zone'
type Target = { kind: TargetKind; id: string }

type FlowPath = { id: string; d: string; p1: { x: number; y: number }; p2: { x: number; y: number } }

const SERVICE_BY_ID = new Map(services.map((service) => [service.id, service]))
const GROUP_BY_ID = new Map(groups.map((group) => [group.id, group]))
const NODE_BY_ID = new Map(nodes.map((node) => [node.id, node]))
const ZONE_BY_ID = new Map(zones.map((zone) => [zone.id, zone]))
const PLACEMENT_BY_SERVICE = new Map(placements.map((item) => [item.serviceId, item]))
const FLOW_BY_ID = new Map(flows.map((flow) => [flow.id, flow]))

const NODES_BY_ZONE = new Map<ZoneId, InfraNode[]>()
for (const node of nodes) {
  const list = NODES_BY_ZONE.get(node.zone) ?? []
  list.push(node)
  NODES_BY_ZONE.set(node.zone, list)
}

const SERVICES_BY_NODE = new Map<NodeId, Service[]>()
const DIRECT_SERVICES_BY_ZONE = new Map<ZoneId, Service[]>()
for (const item of placements) {
  const service = SERVICE_BY_ID.get(item.serviceId)
  if (!service) continue
  if (item.nodeId) {
    const list = SERVICES_BY_NODE.get(item.nodeId) ?? []
    list.push(service)
    SERVICES_BY_NODE.set(item.nodeId, list)
  } else if (item.zoneId) {
    const list = DIRECT_SERVICES_BY_ZONE.get(item.zoneId) ?? []
    list.push(service)
    DIRECT_SERVICES_BY_ZONE.set(item.zoneId, list)
  }
}

const ZONE_SERVICES = new Map<ZoneId, Set<string>>()
for (const zone of zones) {
  const set = new Set<string>()
  for (const service of DIRECT_SERVICES_BY_ZONE.get(zone.id) ?? []) set.add(service.id)
  for (const node of NODES_BY_ZONE.get(zone.id) ?? []) {
    for (const service of SERVICES_BY_NODE.get(node.id) ?? []) set.add(service.id)
  }
  ZONE_SERVICES.set(zone.id, set)
}

const NODE_ZONE = new Map<NodeId, ZoneId>(nodes.map((node) => [node.id, node.zone]))

const ZONE_TONES: Record<ZoneId, FlashName> = {
  internet: 'cyan',
  edge: 'red',
  proxmox: 'blue',
  vps: 'yellow',
  storage: 'olive',
  toulouse: 'pink',
}

const TYPE_COUNTS = new Map(flowTypes.map((type) => [type.id, flows.filter((flow) => flow.type === type.id).length]))

const COPY = {
  all: { en: 'all', fr: 'tous' } as Bi,
  filterLabel: { en: 'filter by flow type', fr: 'filtrer par type de flux' } as Bi,
  flowTypes: { en: 'flows', fr: 'flux' } as Bi,
  noFlows: { en: 'no flow', fr: 'aucun flux' } as Bi,
  hint: {
    en: 'Hover or pick a service, node or zone: its flows light up and the card follows. Click to pin, Esc to clear.',
    fr: 'Survolez ou choisissez un service, un nœud ou une zone\u00a0: ses flux s’allument, la fiche suit. Cliquer épingle, Échap efface.',
  } as Bi,
  edgeTitle: { en: 'OPNsense · VM 503', fr: 'OPNsense · VM 503' } as Bi,
  edgeSub: { en: 'router · firewall · CrowdSec', fr: 'routeur · pare-feu · CrowdSec' } as Bi,
} as const

function refKey(ref: InfraRef): string {
  return `${ref.kind}:${ref.id}`
}

function relatedServiceIds(target: Target): Set<string> {
  if (target.kind === 'service') return new Set([target.id])
  if (target.kind === 'node') {
    return new Set((SERVICES_BY_NODE.get(target.id as NodeId) ?? []).map((service) => service.id))
  }
  return new Set(ZONE_SERVICES.get(target.id as ZoneId) ?? [])
}

function flowTouches(flow: InfraFlow, target: Target, related: Set<string>): boolean {
  const hits = (ref: InfraRef): boolean => {
    if (target.kind === 'service') return ref.kind === 'service' && ref.id === target.id
    if (target.kind === 'node') {
      if (ref.kind === 'node' && ref.id === target.id) return true
      return ref.kind === 'service' && related.has(ref.id)
    }
    if (ref.kind === 'zone') return ref.id === target.id
    if (ref.kind === 'node') return NODE_ZONE.get(ref.id as NodeId) === target.id
    return related.has(ref.id)
  }
  return hits(flow.from) || hits(flow.to)
}

function flowTypesFor(target: Target): Array<{ type: FlowType; count: number }> {
  const related = relatedServiceIds(target)
  const counts = new Map<string, number>()
  for (const flow of flows) {
    if (!flowTouches(flow, target, related)) continue
    counts.set(flow.type, (counts.get(flow.type) ?? 0) + 1)
  }
  return flowTypes
    .filter((type) => counts.has(type.id))
    .map((type) => ({ type, count: counts.get(type.id) ?? 0 }))
}

function round(value: number): string {
  return value.toFixed(1)
}

function zoneCountsLabel(zoneId: ZoneId, lang: Lang): string {
  const nodeCount = NODES_BY_ZONE.get(zoneId)?.length ?? 0
  const serviceCount = ZONE_SERVICES.get(zoneId)?.size ?? 0
  const parts: string[] = []
  if (nodeCount > 0) {
    parts.push(
      lang === 'fr'
        ? `${nodeCount} nœud${nodeCount > 1 ? 's' : ''}`
        : `${nodeCount} node${nodeCount > 1 ? 's' : ''}`,
    )
  }
  if (serviceCount > 0) parts.push(`${serviceCount} services`)
  return parts.join(' · ')
}

export default function V2Lab() {
  const { pick, lang } = useLang()
  const [typeFilter, setTypeFilter] = useState<string | null>(null)
  const [hover, setHover] = useState<Target | null>(null)
  const [pinned, setPinned] = useState<Target | null>(null)
  const [paths, setPaths] = useState<FlowPath[]>([])
  const [size, setSize] = useState({ w: 0, h: 0 })

  const stageRef = useRef<HTMLDivElement | null>(null)
  const titleLabel = pick(site.lab.title)

  const activeTarget = hover ?? pinned
  const activeRelated = activeTarget ? relatedServiceIds(activeTarget) : null
  const activeTypes = activeTarget ? flowTypesFor(activeTarget) : []
  const hasLens = typeFilter !== null || activeTarget !== null

  const targetService = activeTarget?.kind === 'service' ? SERVICE_BY_ID.get(activeTarget.id) : undefined
  const targetNode = activeTarget?.kind === 'node' ? NODE_BY_ID.get(activeTarget.id as NodeId) : undefined
  const targetZone = activeTarget?.kind === 'zone' ? ZONE_BY_ID.get(activeTarget.id as ZoneId) : undefined

  /* Esc clears both the pin and the transient hover lens. */
  useEffect(() => {
    if (!pinned) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setPinned(null)
      setHover(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pinned])

  const togglePin = (target: Target) => {
    setPinned((current) =>
      current && current.kind === target.kind && current.id === target.id ? null : target,
    )
  }

  const clearHover = (target: Target) => {
    setHover((current) =>
      current && current.kind === target.kind && current.id === target.id ? null : current,
    )
  }

  const onMapPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    const element = (event.target as Element | null)?.closest<HTMLElement>('[data-hot-kind]')
    const kind = element?.dataset.hotKind as TargetKind | undefined
    const id = element?.dataset.hotId
    if (!kind || !id) {
      setHover((current) => (current ? null : current))
      return
    }
    setHover((current) =>
      current && current.kind === kind && current.id === id ? current : { kind, id },
    )
  }

  const onMapPointerLeave = () => setHover(null)

  const onMapClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const element = event.target as Element | null
    if (element?.closest('button')) return
    setPinned(null)
  }

  const flowLit = (flow: InfraFlow): boolean | null => {
    if (!hasLens) return null
    if (typeFilter && flow.type !== typeFilter) return false
    if (activeTarget && activeRelated && !flowTouches(flow, activeTarget, activeRelated)) return false
    return true
  }

  /* Measure anchors and rebuild flow curves after layout changes. */
  const measureFlows = useCallback(() => {
    const stage = stageRef.current
    if (!stage) return
    const base = stage.getBoundingClientRect()
    const rectOf = (ref: InfraRef) => {
      const element = stage.querySelector<HTMLElement>(`[data-anchor="${ref.kind}:${ref.id}"]`)
      if (!element) return null
      const rect = element.getBoundingClientRect()
      return {
        x: rect.left - base.left,
        y: rect.top - base.top,
        w: rect.width,
        h: rect.height,
      }
    }

    const pairKeys = flows.map((flow) => [refKey(flow.from), refKey(flow.to)].sort().join('|'))
    const pairTotals = new Map<string, number>()
    for (const key of pairKeys) pairTotals.set(key, (pairTotals.get(key) ?? 0) + 1)
    const pairSeen = new Map<string, number>()
    const next: FlowPath[] = []

    flows.forEach((flow, index) => {
      const a = rectOf(flow.from)
      const b = rectOf(flow.to)
      if (!a || !b) return
      const key = pairKeys[index] ?? ''
      const total = pairTotals.get(key) ?? 1
      const seen = pairSeen.get(key) ?? 0
      pairSeen.set(key, seen + 1)
      const lane = seen - (total - 1) / 2

      const acx = a.x + a.w / 2
      const acy = a.y + a.h / 2
      const bcx = b.x + b.w / 2
      const bcy = b.y + b.h / 2
      const dx = bcx - acx
      const dy = bcy - acy
      const horizontal = Math.abs(dx) >= Math.abs(dy) * 0.8

      let p1: { x: number; y: number }
      let p2: { x: number; y: number }
      let d: string
      if (horizontal) {
        const dir = dx >= 0 ? 1 : -1
        p1 = { x: dir > 0 ? a.x + a.w : a.x, y: acy }
        p2 = { x: dir > 0 ? b.x : b.x + b.w, y: bcy }
        const bow = lane * 18
        const bend = Math.max(22, Math.abs(p2.x - p1.x) * 0.45)
        d = `M${round(p1.x)} ${round(p1.y)} C${round(p1.x + dir * bend)} ${round(p1.y + bow)} ${round(p2.x - dir * bend)} ${round(p2.y + bow)} ${round(p2.x)} ${round(p2.y)}`
      } else {
        const dir = dy >= 0 ? 1 : -1
        p1 = { x: acx, y: dir > 0 ? a.y + a.h : a.y }
        p2 = { x: bcx, y: dir > 0 ? b.y : b.y + b.h }
        const bow = lane * 16
        const bend = Math.max(18, Math.abs(p2.y - p1.y) * 0.45)
        d = `M${round(p1.x)} ${round(p1.y)} C${round(p1.x + bow)} ${round(p1.y + dir * bend)} ${round(p2.x + bow)} ${round(p2.y - dir * bend)} ${round(p2.x)} ${round(p2.y)}`
      }
      next.push({ id: flow.id, d, p1, p2 })
    })

    setSize({ w: Math.round(stage.offsetWidth), h: Math.round(stage.offsetHeight) })
    setPaths(next)
  }, [])

  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    measureFlows()
    let raf = 0
    const schedule = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(measureFlows)
    }
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    observer?.observe(stage)
    window.addEventListener('resize', schedule)
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (stage.isConnected) schedule()
      })
    }
    return () => {
      cancelAnimationFrame(raf)
      observer?.disconnect()
      window.removeEventListener('resize', schedule)
    }
  }, [measureFlows, lang])

  const renderChip = (service: Service) => {
    const accent = FLASH[GROUP_COLORS[service.group] ?? 'blue']
    const target: Target = { kind: 'service', id: service.id }
    const isPinned = pinned?.kind === 'service' && pinned.id === service.id
    const isHot = hover?.kind === 'service' && hover.id === service.id
    const isDim = activeRelated ? !activeRelated.has(service.id) : false
    return (
      <button
        key={service.id}
        type="button"
        className="v2lab__chip"
        data-anchor={`service:${service.id}`}
        data-hot-kind="service"
        data-hot-id={service.id}
        data-hot={isHot ? 'true' : undefined}
        data-pinned={isPinned ? 'true' : undefined}
        data-dim={isDim ? 'true' : undefined}
        aria-pressed={isPinned}
        onClick={() => togglePin(target)}
        onFocus={() => setHover(target)}
        onBlur={() => clearHover(target)}
      >
        <span
          className="v2lab__chip-sq"
          aria-hidden="true"
          style={{ background: accent }}
        />
        <ServiceIcon service={service} className="v2lab__chip-icon" />
        <span className="v2lab__chip-name">{service.name}</span>
      </button>
    )
  }

  const renderZone = (zoneId: ZoneId) => {
    const zone: InfraZone | undefined = ZONE_BY_ID.get(zoneId)
    if (!zone) return null
    const target: Target = { kind: 'zone', id: zone.id }
    const isPinned = pinned?.kind === 'zone' && pinned.id === zone.id
    const isHot = hover?.kind === 'zone' && hover.id === zone.id
    const zoneNodes = NODES_BY_ZONE.get(zone.id) ?? []
    return (
      <section
        key={zone.id}
        className={`v2lab__zone v2lab__zone--${zone.id}`}
        aria-label={pick(zone.label)}
        data-hot-kind="zone"
        data-hot-id={zone.id}
      >
        <button
          type="button"
          className="v2lab__zone-head"
          data-anchor={`zone:${zone.id}`}
          data-hot-kind="zone"
          data-hot-id={zone.id}
          data-hot={isHot ? 'true' : undefined}
          data-pinned={isPinned ? 'true' : undefined}
          aria-pressed={isPinned}
          onClick={() => togglePin(target)}
          onFocus={() => setHover(target)}
          onBlur={() => clearHover(target)}
        >
          <span className="v2lab__zone-name">
            <span
              className="v2lab__zone-sq"
              aria-hidden="true"
              style={{ background: FLASH[ZONE_TONES[zone.id]] }}
            />
            {pick(zone.label)}
          </span>
          <span className="label v2lab__zone-count">{zoneCountsLabel(zone.id, lang)}</span>
        </button>

        {zone.id === 'internet' ? (
          <p className="v2lab__solo-note">{pick(zone.note)}</p>
        ) : zone.id === 'edge' ? (
          <div className="v2lab__node v2lab__node--solo">
            <div className="v2lab__node-static">
              <span className="v2lab__node-name">{pick(COPY.edgeTitle)}</span>
              <span className="v2lab__node-sub">{pick(COPY.edgeSub)}</span>
            </div>
            <div className="v2lab__chips">
              {(DIRECT_SERVICES_BY_ZONE.get('edge') ?? []).map(renderChip)}
            </div>
          </div>
        ) : (
          <div className="v2lab__nodes">
            {zoneNodes.map((node) => {
              const nodeTarget: Target = { kind: 'node', id: node.id }
              const nodePinned = pinned?.kind === 'node' && pinned.id === node.id
              const nodeHot = hover?.kind === 'node' && hover.id === node.id
              const nodeServices = SERVICES_BY_NODE.get(node.id) ?? []
              return (
                <div
                  key={node.id}
                  className={nodeServices.length > 0 ? 'v2lab__node' : 'v2lab__node v2lab__node--empty'}
                  data-hot-kind="node"
                  data-hot-id={node.id}
                  data-hot={nodeHot ? 'true' : undefined}
                  data-pinned={nodePinned ? 'true' : undefined}
                >
                  <button
                    type="button"
                    className="v2lab__node-head"
                    data-anchor={`node:${node.id}`}
                    data-hot-kind="node"
                    data-hot-id={node.id}
                    data-hot={nodeHot ? 'true' : undefined}
                    data-pinned={nodePinned ? 'true' : undefined}
                    aria-pressed={nodePinned}
                    onClick={() => togglePin(nodeTarget)}
                    onFocus={() => setHover(nodeTarget)}
                    onBlur={() => clearHover(nodeTarget)}
                  >
                    <span className="v2lab__node-name">{pick(node.label)}</span>
                    <span className="v2lab__node-sub">{pick(node.sub)}</span>
                  </button>
                  {nodeServices.length > 0 ? (
                    <div className="v2lab__chips">{nodeServices.map(renderChip)}</div>
                  ) : null}
                </div>
              )
            })}
          </div>
        )}
      </section>
    )
  }

  const renderTypes = (types: Array<{ type: FlowType; count: number }>) => (
    <div className="v2lab__panel-types">
      <span className="label v2lab__types-label">{pick(COPY.flowTypes)}</span>
      {types.length > 0 ? (
        <span className="v2lab__ftypes">
          {types.map(({ type, count }) => (
            <span className="v2lab__ftype" key={type.id}>
              <span
                className="v2lab__ftype-sq"
                aria-hidden="true"
                style={{ background: FLASH[type.tone as FlashName] }}
              />
              <span>{pick(type.label)}</span>
              <span className="serif v2lab__ftype-n">{count}</span>
            </span>
          ))}
        </span>
      ) : (
        <span className="label v2lab__panel-none">{pick(COPY.noFlows)}</span>
      )}
    </div>
  )

  const countsLine =
    lang === 'fr'
      ? `${nodes.length} nœuds · ${zones.length} zones · ${services.length} services · ${flows.length} flux`
      : `${nodes.length} nodes · ${zones.length} zones · ${services.length} services · ${flows.length} flows`

  const serviceGroup = targetService ? GROUP_BY_ID.get(targetService.group) : undefined
  const placement = targetService ? PLACEMENT_BY_SERVICE.get(targetService.id) : undefined
  const placementNode = placement?.nodeId ? NODE_BY_ID.get(placement.nodeId) : undefined
  const placementZone = placement?.zoneId ? ZONE_BY_ID.get(placement.zoneId) : undefined
  const serviceHost = placementNode
    ? pick(placementNode.label)
    : placementZone
      ? pick(placementZone.label)
      : ''
  const serviceHostNote = placement?.note ? pick(placement.note) : ''

  const nodeZone = targetNode ? ZONE_BY_ID.get(targetNode.zone) : undefined
  const nodeServiceCount = targetNode ? (SERVICES_BY_NODE.get(targetNode.id) ?? []).length : 0

  return (
    <section className="chapter v2lab" id="lab" aria-labelledby="lab-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label">
          <span aria-hidden="true">(</span>
          {titleLabel}
          <span aria-hidden="true">)</span>
        </Reveal>
        <ChapterTitle id="lab-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead">
          <p data-color-scramble>{pick(site.lab.lead)}</p>
        </Reveal>
      </div>

      <div className="v2lab__meta">
        <p className="label v2lab__meta-note">{pick(site.lab.map.note)}</p>
        <p className="label v2lab__meta-counts">{countsLine}</p>
      </div>

      <div className="v2lab__filters" role="group" aria-label={pick(COPY.filterLabel)}>
        <button
          type="button"
          className="v2lab__filter"
          aria-pressed={typeFilter === null}
          onClick={() => setTypeFilter(null)}
        >
          <span className="v2lab__filter-sq" aria-hidden="true" style={{ background: 'var(--ink)' }} />
          <span>{pick(COPY.all)}</span>
          <span className="serif v2lab__filter-n">{flows.length}</span>
        </button>
        {flowTypes.map((type) => (
          <button
            key={type.id}
            type="button"
            className="v2lab__filter"
            aria-pressed={typeFilter === type.id}
            onClick={() => setTypeFilter((current) => (current === type.id ? null : type.id))}
          >
            <span
              className="v2lab__filter-sq"
              aria-hidden="true"
              style={{ background: FLASH[type.tone as FlashName] }}
            />
            <span>{pick(type.label)}</span>
            <span className="serif v2lab__filter-n">{TYPE_COUNTS.get(type.id) ?? 0}</span>
          </button>
        ))}
      </div>

      <div className="v2lab__body">
        <aside
          className="v2lab__panel"
          data-active={activeTarget ? 'true' : 'false'}
          aria-live="polite"
          aria-atomic="true"
        >
          {targetService ? (
            <div className="v2lab__panel-in">
              <div className="v2lab__panel-head">
                <ServiceIcon
                  service={targetService}
                  accent={FLASH[GROUP_COLORS[targetService.group] ?? 'blue']}
                  className="v2lab__panel-icon"
                />
                <div>
                  <p className="v2lab__panel-name">{targetService.name}</p>
                  <p className="label v2lab__panel-sub">
                    {serviceGroup ? pick(serviceGroup.label) : ''}
                  </p>
                </div>
              </div>
              <p className="v2lab__panel-line">{pick(targetService.line)}</p>
              <dl className="v2lab__facts">
                <div>
                  <dt className="label">{pick(ui.host)}</dt>
                  <dd>
                    {serviceHost}
                    {serviceHostNote ? ` · ${serviceHostNote}` : ''}
                  </dd>
                </div>
              </dl>
              <p className="v2lab__state">
                {targetService.exposed ? pick(ui.exposed) : pick(ui.internal)}
              </p>
              {renderTypes(activeTypes)}
            </div>
          ) : targetNode ? (
            <div className="v2lab__panel-in">
              <div className="v2lab__panel-head">
                <div>
                  <p className="v2lab__panel-name">{pick(targetNode.label)}</p>
                  <p className="label v2lab__panel-sub">{nodeZone ? pick(nodeZone.label) : ''}</p>
                </div>
              </div>
              <p className="v2lab__panel-line">{pick(targetNode.sub)}</p>
              <dl className="v2lab__facts">
                <div>
                  <dt className="label">{pick(ui.servicesPlural)}</dt>
                  <dd>{nodeServiceCount}</dd>
                </div>
              </dl>
              {renderTypes(activeTypes)}
            </div>
          ) : targetZone ? (
            <div className="v2lab__panel-in">
              <div className="v2lab__panel-head">
                <div>
                  <p className="v2lab__panel-name">{pick(targetZone.label)}</p>
                  <p className="label v2lab__panel-sub">{zoneCountsLabel(targetZone.id, lang)}</p>
                </div>
              </div>
              <p className="v2lab__panel-line">{pick(targetZone.note)}</p>
              {renderTypes(activeTypes)}
            </div>
          ) : (
            <div className="v2lab__panel-in">
              <p className="v2lab__panel-lead">{pick(COPY.hint)}</p>
              <p className="label v2lab__panel-stats">{countsLine}</p>
            </div>
          )}
        </aside>

        <div className="v2lab__stage" ref={stageRef} data-lens={hasLens ? 'true' : 'false'}>
          <svg
            className="v2lab__flows"
            width={size.w}
            height={size.h}
            aria-hidden="true"
            focusable="false"
          >
            {paths.map((path) => {
              const flow = FLOW_BY_ID.get(path.id)
              if (!flow) return null
              const type = flowTypes.find((item) => item.id === flow.type)
              const lit = flowLit(flow)
              return (
                <g
                  key={path.id}
                  className="v2lab__flow-group"
                  data-lit={lit === null ? undefined : lit ? 'true' : 'false'}
                  style={{ '--flow': FLASH[(type?.tone ?? 'blue') as FlashName] } as CSSProperties}
                >
                  <path className="v2lab__flow" d={path.d} />
                  <circle className="v2lab__flow-dot" cx={path.p1.x} cy={path.p1.y} r="2.4" />
                  <circle className="v2lab__flow-dot" cx={path.p2.x} cy={path.p2.y} r="2.4" />
                </g>
              )
            })}
          </svg>

          <div
            className="v2lab__map"
            onPointerMove={onMapPointerMove}
            onPointerLeave={onMapPointerLeave}
            onClick={onMapClick}
          >
            {renderZone('internet')}
            {renderZone('edge')}
            {renderZone('proxmox')}
            <div className="v2lab__aside">
              {renderZone('vps')}
              {renderZone('storage')}
              {renderZone('toulouse')}
            </div>
          </div>
        </div>
      </div>

      <ChapterFoot chapter="lab" />
    </section>
  )
}
