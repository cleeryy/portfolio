import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, FocusEvent, PointerEvent as ReactPointerEvent } from 'react'
import { gsap } from 'gsap'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { placements, nodes, zones } from '../../content/infra'
import { services, groups, serviceTotals } from '../../content/services'
import type { Service, ServiceGroupId } from '../../content/services'
import { site } from '../../content/site'
import { servicesLeadV2 } from '../../content/v2'
import { FLASH, GROUP_COLORS } from '../../lib/palette'
import { useReducedMotion } from '../../lib/motion'
import { ui } from '../../ui/copy'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import Roll from '../../ui/Roll'
import ServiceIcon from '../../ui/ServiceIcon'
import ChapterFoot from '../../chrome/ChapterFoot'
import './v2-services.css'

/* ============================================================================
   V2Services — chapter 04 on /v2: compact bento of the 41 services
   ----------------------------------------------------------------------------
   One module per service (icon tile + name), grouped in seven small-headed
   sections; filter chips (all + 7 groups, counts) keep aria-pressed. Desktop
   8 columns, tablet 4, mobile 2.

   Hover/focus: an organic paper card follows the pointer with lag (GSAP
   quickTo), persists between modules, crossfades content and morphs its size
   with a FLIP-like scale (WAAPI) instead of flashing; it leaves when the
   pointer exits the grid. A fixed ruled readout under the toolbar always
   carries the same preview for touch and keyboard (aria-live).

   Click/Enter on a module expands it in place: it spans the full row of its
   group grid and shows the full line, group, host placement, exposed state and
   group description; one open at a time; aria-expanded; click or Esc closes
   and returns focus to the module.
   ========================================================================== */

type Filter = 'all' | ServiceGroupId

const FINE_QUERY = '(hover: hover) and (pointer: fine)'
const pad2 = (value: number) => String(value).padStart(2, '0')

const GROUP_MEMBERS = new Map<ServiceGroupId, Service[]>()
for (const group of groups) {
  GROUP_MEMBERS.set(
    group.id,
    services.filter((service) => service.group === group.id),
  )
}
const SERVICE_BY_ID = new Map(services.map((service) => [service.id, service]))
const GROUP_BY_ID = new Map(groups.map((group) => [group.id, group]))
const PLACEMENT_BY_SERVICE = new Map(placements.map((item) => [item.serviceId, item]))
const NODE_BY_ID = new Map(nodes.map((node) => [node.id, node]))
const ZONE_BY_ID = new Map(zones.map((zone) => [zone.id, zone]))

const groupColor = (groupId: ServiceGroupId) => FLASH[GROUP_COLORS[groupId] ?? 'blue']

const COPY = {
  hint: {
    en: 'Hover or pick a service to read it; click to open its card.',
    fr: 'Survolez ou choisissez un service pour le lire\u00a0; cliquez pour ouvrir sa fiche.',
  } as Bi,
  closeHint: { en: 'click or Esc to close', fr: 'cliquer ou Échap pour fermer' } as Bi,
} as const

export default function V2Services() {
  const { pick, lang } = useLang()
  const reduced = useReducedMotion()
  const [filter, setFilter] = useState<Filter>('all')
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [focusId, setFocusId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [cardId, setCardId] = useState<string | null>(null)
  const [leavingId, setLeavingId] = useState<string | null>(null)
  const [cardOn, setCardOn] = useState(false)

  const gridRef = useRef<HTMLDivElement | null>(null)
  const cardRef = useRef<HTMLDivElement | null>(null)
  const cardScaleRef = useRef<HTMLDivElement | null>(null)
  const rawPointerRef = useRef({ x: 0, y: 0 })
  const flipFirstRef = useRef<DOMRect | null>(null)
  const cardOnRef = useRef(false)
  const cardIdRef = useRef<string | null>(null)
  const cardMoveRef = useRef<{ x: (value: number) => void; y: (value: number) => void } | null>(null)
  const leaveTimer = useRef(0)
  const skipFocusCard = useRef(false)

  const titleLabel = pick(site.services.title)

  const visibleGroups = useMemo(
    () => (filter === 'all' ? groups : groups.filter((group) => group.id === filter)),
    [filter],
  )
  const count = useMemo(
    () => visibleGroups.reduce((sum, group) => sum + (GROUP_MEMBERS.get(group.id)?.length ?? 0), 0),
    [visibleGroups],
  )

  const readId = hoverId ?? focusId ?? expandedId
  const readService = readId ? SERVICE_BY_ID.get(readId) : undefined
  const cardService = cardId ? SERVICE_BY_ID.get(cardId) : undefined
  const leavingService = leavingId ? SERVICE_BY_ID.get(leavingId) : undefined

  const setCardVisible = (on: boolean) => {
    cardOnRef.current = on
    setCardOn(on)
  }

  const placeCard = (px: number, py: number, instant = false) => {
    const el = cardRef.current
    rawPointerRef.current = { x: px, y: py }
    if (!el) return
    const width = el.offsetWidth || 292
    const height = el.offsetHeight || 132
    const margin = 12
    let left = px + 18
    let top = py + 18
    if (left + width > window.innerWidth - margin) left = px - width - 18
    if (top + height > window.innerHeight - margin) top = py - height - 18
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin))
    top = Math.max(margin, Math.min(top, window.innerHeight - height - margin))
    if (!cardMoveRef.current) return
    if (instant) gsap.set(el, { x: left, y: top })
    else {
      cardMoveRef.current.x(left)
      cardMoveRef.current.y(top)
    }
  }

  /* Lag the card toward the pointer with GSAP quickTo (instant if reduced). */
  useLayoutEffect(() => {
    const el = cardRef.current
    if (!el) return
    const quickX = gsap.quickTo(el, 'x', {
      duration: reduced ? 0.001 : 0.34,
      ease: 'power3.out',
    })
    const quickY = gsap.quickTo(el, 'y', {
      duration: reduced ? 0.001 : 0.34,
      ease: 'power3.out',
    })
    cardMoveRef.current = { x: (value) => quickX(value), y: (value) => quickY(value) }
    return () => {
      cardMoveRef.current = null
      gsap.killTweensOf(el)
    }
  }, [reduced])

  const captureFlip = () => {
    if (!cardOnRef.current) return null
    const scaleEl = cardScaleRef.current
    if (!scaleEl) return null
    const rect = scaleEl.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0 ? rect : null
  }

  const showCard = (id: string | null) => {
    const previous = cardIdRef.current
    if (id === previous) return
    flipFirstRef.current = captureFlip()
    cardIdRef.current = id
    if (previous && id) {
      setLeavingId(previous)
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = window.setTimeout(() => setLeavingId(null), 260)
    } else if (!id) {
      window.clearTimeout(leaveTimer.current)
      setLeavingId(null)
    }
    setCardId(id)
  }

  /* FLIP-like morph of the content box + clamp position after a content swap. */
  useLayoutEffect(() => {
    const scaleEl = cardScaleRef.current
    const first = flipFirstRef.current
    flipFirstRef.current = null
    if (scaleEl && first && !reduced) {
      for (const animation of scaleEl.getAnimations()) animation.cancel()
      const last = scaleEl.getBoundingClientRect()
      if (last.width > 0 && last.height > 0) {
        const sx = first.width / last.width
        const sy = first.height / last.height
        if (Math.abs(1 - sx) > 0.015 || Math.abs(1 - sy) > 0.015) {
          scaleEl.animate(
            [
              { transform: `scale(${sx.toFixed(4)}, ${sy.toFixed(4)})` },
              { transform: 'scale(1, 1)' },
            ],
            { duration: 300, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          )
        }
      }
    }
    if (cardOnRef.current) placeCard(rawPointerRef.current.x, rawPointerRef.current.y, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cardId, reduced, lang])

  useEffect(() => {
    return () => {
      window.clearTimeout(leaveTimer.current)
    }
  }, [])

  /* Esc closes the expanded module and hands focus back to it. */
  useEffect(() => {
    if (!expandedId) return
    const id = expandedId
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setExpandedId(null)
      setHoverId(null)
      setCardVisible(false)
      skipFocusCard.current = true
      requestAnimationFrame(() => {
        gridRef.current
          ?.querySelector<HTMLElement>(`button[data-service-id="${id}"]`)
          ?.focus({ preventScroll: true })
        skipFocusCard.current = false
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expandedId])

  const hostOf = (serviceId: string): { label: string; note: string } => {
    const placement = PLACEMENT_BY_SERVICE.get(serviceId)
    if (placement?.nodeId) {
      const node = NODE_BY_ID.get(placement.nodeId)
      return {
        label: node ? pick(node.label) : placement.nodeId,
        note: placement.note ? pick(placement.note) : '',
      }
    }
    if (placement?.zoneId) {
      const zone = ZONE_BY_ID.get(placement.zoneId)
      return {
        label: zone ? pick(zone.label) : placement.zoneId,
        note: placement.note ? pick(placement.note) : '',
      }
    }
    return { label: '', note: '' }
  }

  const onFilter = (next: Filter) => {
    setFilter(next)
    setExpandedId(null)
    setHoverId(null)
    setFocusId(null)
    setCardVisible(false)
    showCard(null)
  }

  const onModuleClick = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null)
      return
    }
    setExpandedId(id)
    setHoverId(null)
    setCardVisible(false)
  }

  const onModuleFocus = (service: Service, element: HTMLButtonElement) => {
    setFocusId(service.id)
    if (skipFocusCard.current) return
    if (!window.matchMedia(FINE_QUERY).matches) return
    const rect = element.getBoundingClientRect()
    rawPointerRef.current = { x: rect.right, y: rect.top }
    if (cardIdRef.current !== service.id) showCard(service.id)
    setCardVisible(true)
    placeCard(rect.right, rect.top)
  }

  const onGridPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    rawPointerRef.current = { x: event.clientX, y: event.clientY }
    const target = (event.target as Element | null)?.closest<HTMLElement>('[data-service-id]')
    const id = target?.dataset.serviceId ?? null
    if (id && id === expandedId) {
      if (cardOnRef.current) setCardVisible(false)
      setHoverId(null)
      return
    }
    if (id) {
      if (hoverId !== id) setHoverId(id)
      if (cardIdRef.current !== id) showCard(id)
      if (!cardOnRef.current) setCardVisible(true)
      placeCard(event.clientX, event.clientY)
    } else if (cardOnRef.current) {
      placeCard(event.clientX, event.clientY)
    }
  }

  const onGridPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return
    setCardVisible(false)
    setHoverId(null)
  }

  const onGridBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (next && event.currentTarget.contains(next)) return
    setFocusId(null)
    if (!cardOnRef.current) return
    setCardVisible(false)
  }

  const cardBody = (service: Service) => {
    const accent = groupColor(service.group)
    const group = GROUP_BY_ID.get(service.group)
    return (
      <>
        <ServiceIcon service={service} accent={accent} className="v2svc__card-icon" />
        <span className="v2svc__card-body">
          <span className="v2svc__card-name">{service.name}</span>
          <span className="v2svc__card-line">{pick(service.line)}</span>
          <span className="v2svc__card-meta">
            <span className="v2svc__card-group">{group ? pick(group.label) : ''}</span>
            <span className="v2svc__card-tag">
              {service.exposed ? pick(ui.exposed) : pick(ui.internal)}
            </span>
          </span>
        </span>
      </>
    )
  }

  const readAccent = readService ? groupColor(readService.group) : FLASH.blue
  const readGroup = readService ? GROUP_BY_ID.get(readService.group) : undefined
  const cardWidth = cardService
    ? Math.max(252, Math.min(316, Math.round(246 + (pick(cardService.line).length - 24) * 1.5)))
    : undefined

  return (
    <section className="chapter v2svc" id="services" aria-labelledby="services-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label">
          <span aria-hidden="true">(</span>
          {titleLabel}
          <span aria-hidden="true">)</span>
        </Reveal>
        <ChapterTitle id="services-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead">
          <p data-color-scramble>{pick(servicesLeadV2)}</p>
        </Reveal>
      </div>

      <div className="v2svc__toolbar">
        <p className="v2svc__counter" aria-live="polite" aria-atomic="true">
          <span className="v2svc__count" aria-hidden="true">
            <Roll value={count} />
          </span>
          <span className="label v2svc__unit" aria-hidden="true">
            {pick(ui.servicesPlural)}
          </span>
          <span className="label v2svc__total" aria-hidden="true">
            / {serviceTotals.total}
          </span>
          <span className="sr-only">{`${count} ${pick(ui.servicesPlural)}`}</span>
        </p>
        <div
          className="v2svc__filters"
          role="group"
          aria-label={pick(site.services.filters.label)}
        >
          <button
            type="button"
            className="v2svc__chip"
            aria-pressed={filter === 'all'}
            onClick={() => onFilter('all')}
          >
            <span className="v2svc__chip-sq" aria-hidden="true" style={{ background: 'var(--ink)' }} />
            <span>{pick(site.services.filters.all)}</span>
            <span className="v2svc__chip-n serif">{serviceTotals.total}</span>
          </button>
          {groups.map((group) => {
            const active = filter === group.id
            return (
              <button
                key={group.id}
                type="button"
                className="v2svc__chip"
                aria-pressed={active}
                onClick={() => onFilter(group.id)}
              >
                <span
                  className="v2svc__chip-sq"
                  aria-hidden="true"
                  style={{ background: groupColor(group.id) }}
                />
                <span>{pick(group.label)}</span>
                <span className="v2svc__chip-n serif">
                  {GROUP_MEMBERS.get(group.id)?.length ?? 0}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="v2svc__readout" aria-live="polite" aria-atomic="true">
        {readService ? (
          <>
            <ServiceIcon
              service={readService}
              accent={readAccent}
              className="v2svc__readout-icon"
            />
            <span className="v2svc__readout-name">{readService.name}</span>
            <span className="label v2svc__readout-group">
              {readGroup ? pick(readGroup.label) : ''}
            </span>
            <span className="v2svc__readout-line">{pick(readService.line)}</span>
            <span className="label v2svc__readout-tag">
              {readService.exposed ? pick(ui.exposed) : pick(ui.internal)}
            </span>
          </>
        ) : (
          <span className="label v2svc__readout-hint">{pick(COPY.hint)}</span>
        )}
      </p>

      <div
        className="v2svc__groups"
        ref={gridRef}
        onPointerMove={onGridPointerMove}
        onPointerLeave={onGridPointerLeave}
        onBlur={onGridBlur}
      >
        {visibleGroups.map((group) => {
          const members = GROUP_MEMBERS.get(group.id) ?? []
          const index = groups.findIndex((item) => item.id === group.id)
          const accent = groupColor(group.id)
          return (
            <section
              className="v2svc__group"
              key={group.id}
              aria-labelledby={`v2svc-grp-${group.id}`}
            >
              <header className="v2svc__group-head">
                <span className="v2svc__group-ref serif">
                  ({pad2(index + 1)} / {pad2(groups.length)})
                </span>
                <h3 className="v2svc__group-title" id={`v2svc-grp-${group.id}`}>
                  <span
                    className="v2svc__group-sq"
                    aria-hidden="true"
                    style={{ background: accent }}
                  />
                  {pick(group.label)}
                </h3>
                <span className="label v2svc__group-count">{members.length}</span>
              </header>
              <div className="v2svc__grid">
                {members.map((service) => {
                  const expanded = expandedId === service.id
                  const serviceAccent = groupColor(service.group)
                  const host = expanded ? hostOf(service.id) : null
                  return (
                    <div
                      key={service.id}
                      className={expanded ? 'v2svc__cell is-expanded' : 'v2svc__cell'}
                      data-service-id={service.id}
                      onClick={expanded ? () => setExpandedId(null) : undefined}
                    >
                      <button
                        type="button"
                        className="v2svc__mod"
                        data-service-id={service.id}
                        aria-expanded={expanded}
                        style={{ '--glyph': serviceAccent } as CSSProperties}
                        onClick={(event) => {
                          event.stopPropagation()
                          onModuleClick(service.id)
                        }}
                        onFocus={(event) => onModuleFocus(service, event.currentTarget)}
                      >
                        <span className="v2svc__mod-main">
                          <ServiceIcon
                            service={service}
                            accent={serviceAccent}
                            className="v2svc__mod-icon"
                          />
                          <span className="v2svc__mod-name">{service.name}</span>
                          <span className="v2svc__mod-mark" aria-hidden="true">
                            {expanded ? '−' : '+'}
                          </span>
                        </span>
                      </button>
                      {expanded && host ? (
                        <span className="v2svc__detail">
                          <span className="v2svc__detail-line">{pick(service.line)}</span>
                          <span className="v2svc__detail-meta">
                            <span className="v2svc__detail-pair">
                              <span className="label">{pick(ui.group)}</span>
                              <span>{pick(group.label)}</span>
                            </span>
                            <span className="v2svc__detail-pair">
                              <span className="label">{pick(ui.host)}</span>
                              <span>
                                {host.label}
                                {host.note ? ` · ${host.note}` : ''}
                              </span>
                            </span>
                            <span className="v2svc__tag">
                              {service.exposed ? pick(ui.exposed) : pick(ui.internal)}
                            </span>
                          </span>
                          <span className="v2svc__detail-desc">{pick(group.description)}</span>
                          <span className="label v2svc__detail-hint">{pick(COPY.closeHint)}</span>
                        </span>
                      ) : null}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <div
        className="v2svc__card"
        ref={cardRef}
        data-on={cardOn && cardService ? 'true' : 'false'}
        style={cardWidth ? { width: `${cardWidth}px` } : undefined}
        aria-hidden="true"
      >
        <div className="v2svc__card-scale" ref={cardScaleRef}>
          {leavingService ? (
            <div className="v2svc__card-layer is-leaving" key={`out-${leavingService.id}`}>
              {cardBody(leavingService)}
            </div>
          ) : null}
          {cardService ? (
            <div className="v2svc__card-layer is-current" key={`in-${cardService.id}`}>
              {cardBody(cardService)}
            </div>
          ) : null}
        </div>
      </div>

      <ChapterFoot chapter="services" />
    </section>
  )
}
