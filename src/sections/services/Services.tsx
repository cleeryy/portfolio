import { useMemo, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react'
import { useLang } from '../../lib/i18n'
import { services, groups, spotlight, serviceTotals } from '../../content/services'
import type { Service, ServiceGroupId } from '../../content/services'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { FLASH, GROUP_COLORS } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import Roll from '../../ui/Roll'
import ChapterFoot from '../../chrome/ChapterFoot'
import './services.css'

/* ============================================================================
   Services — chapter 04: the 41-service matrix in 7 groups (v15)
   ----------------------------------------------------------------------------
   Filter chips: Tous + 7 groups (colour square + count). Two-column matrix,
   rolling counter, spotlight services wear a coloured square. Every service
   name is a button: hover or focus previews it, click pins it. The preview
   lives in a ruled line under the toolbar (always visible, aria-live) and, on
   a fine pointer, in a small card that follows the cursor — a generated
   monogram tile, the name, the one-liner, the group and the exposed state.
   No logo, no image request.
   ========================================================================== */

type Filter = 'all' | ServiceGroupId

const SPOTLIGHT = new Set(spotlight)
const GROUP_INDEX = new Map(groups.map((group, index) => [group.id, index]))
const GROUP_MEMBERS = new Map<ServiceGroupId, Service[]>()
for (const group of groups) {
  GROUP_MEMBERS.set(
    group.id,
    services.filter((service) => service.group === group.id),
  )
}
const SERVICE_BY_ID = new Map(services.map((service) => [service.id, service]))
const GROUP_BY_ID = new Map(groups.map((group) => [group.id, group]))

function monogram(name: string): string {
  const letters = name.replace(/[^a-z0-9]/gi, '')
  return (letters.slice(0, 2) || name.slice(0, 1)).toUpperCase()
}

function groupColor(groupId: ServiceGroupId): string {
  return FLASH[GROUP_COLORS[groupId] ?? 'blue']
}

/** Monogram tile style: ink text on the warm colours, paper on blue. */
function tileStyle(color: string): CSSProperties {
  return {
    '--glyph': color,
    color: color === FLASH.blue ? 'var(--paper)' : 'var(--ink)',
  } as CSSProperties
}

export default function Services() {
  const { pick } = useLang()
  const [filter, setFilter] = useState<Filter>('all')
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [pinnedId, setPinnedId] = useState<string | null>(null)
  const [cardOn, setCardOn] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)

  const visibleGroups = useMemo(
    () => (filter === 'all' ? groups : groups.filter((group) => group.id === filter)),
    [filter],
  )
  const count = useMemo(
    () =>
      visibleGroups.reduce((sum, group) => sum + (GROUP_MEMBERS.get(group.id)?.length ?? 0), 0),
    [visibleGroups],
  )

  const previewId = hoverId ?? pinnedId
  const previewService = previewId ? SERVICE_BY_ID.get(previewId) : undefined
  const previewGroup = previewService ? GROUP_BY_ID.get(previewService.group) : undefined
  const previewAccent = previewService ? groupColor(previewService.group) : FLASH.blue
  const titleLabel = pick(site.services.title)

  const placeCard = (px: number, py: number) => {
    const el = cardRef.current
    if (!el) return
    const box = el.getBoundingClientRect()
    const w = box.width || 304
    const h = Math.max(box.height, 160)
    let left = px + 18
    let top = py + 18
    if (left + w > window.innerWidth - 12) left = px - w - 18
    if (top + h > window.innerHeight - 12) top = py - h - 18
    left = Math.max(12, Math.min(left, window.innerWidth - w - 12))
    top = Math.max(12, Math.min(top, window.innerHeight - h - 12))
    el.style.transform = `translate3d(${left}px, ${top}px, 0)`
  }

  const onNameEnter = (event: ReactPointerEvent<HTMLButtonElement>, service: Service) => {
    setHoverId(service.id)
    if (event.pointerType === 'touch') return
    setCardOn(true)
    placeCard(event.clientX, event.clientY)
  }

  const onNameMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === 'touch') return
    placeCard(event.clientX, event.clientY)
  }

  const onNameFocus = (service: Service, element: HTMLButtonElement) => {
    setHoverId(service.id)
    const rect = element.getBoundingClientRect()
    setCardOn(true)
    placeCard(rect.right + 2, rect.top + 8)
  }

  const onNameLeave = () => {
    setHoverId(null)
    setCardOn(false)
  }

  return (
    <section className="chapter services" id="services" aria-labelledby="services-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label">
          <span aria-hidden="true">(</span>
          {titleLabel}
          <span aria-hidden="true">)</span>
        </Reveal>
        <ChapterTitle id="services-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead">
          <p data-color-scramble>{pick(site.services.lead)}</p>
        </Reveal>
      </div>

      <div className="services__toolbar">
        <div className="services__counter-wrap">
          <Reveal as="div" block delay={0.18}>
            <p className="services__counter" aria-live="polite" aria-atomic="true">
              <span className="services__number" aria-hidden="true">
                <Roll value={count} />
              </span>
              <span className="services__unit label" aria-hidden="true">
                {pick(ui.servicesPlural)}
              </span>
              <span className="services__total label" aria-hidden="true">
                / {serviceTotals.total}
              </span>
              <span className="sr-only">{`${count} ${pick(ui.servicesPlural)}`}</span>
            </p>
          </Reveal>
        </div>

        <div
          className="services__filters"
          role="group"
          aria-label={pick(site.services.filters.label)}
        >
          <button
            type="button"
            className={filter === 'all' ? 'chip is-active' : 'chip'}
            aria-pressed={filter === 'all'}
            data-press=""
            onClick={() => setFilter('all')}
          >
            <span
              className="chip__sq"
              aria-hidden="true"
              style={{ '--glyph': 'var(--ink)' } as CSSProperties}
            />
            <span>{pick(site.services.filters.all)}</span>
            <span className="chip__n serif">{serviceTotals.total}</span>
          </button>
          {groups.map((group) => {
            const accent = FLASH[GROUP_COLORS[group.id] ?? 'blue']
            const active = filter === group.id
            return (
              <button
                key={group.id}
                type="button"
                className={active ? 'chip is-active' : 'chip'}
                aria-pressed={active}
                data-press=""
                onClick={() => setFilter(group.id)}
              >
                <span
                  className="chip__sq"
                  aria-hidden="true"
                  style={{ '--glyph': accent } as CSSProperties}
                />
                <span>{pick(group.label)}</span>
                <span className="chip__n serif">{GROUP_MEMBERS.get(group.id)?.length ?? 0}</span>
              </button>
            )
          })}
        </div>
      </div>

      <p className="svc-preview" aria-live="polite" aria-atomic="true">
        {previewService ? (
          <>
            <span
              className="svc-preview__tile"
              aria-hidden="true"
              style={tileStyle(previewAccent)}
            >
              {monogram(previewService.name)}
            </span>
            <span className="svc-preview__name">{previewService.name}</span>
            <span className="svc-preview__group label">
              {previewGroup ? pick(previewGroup.label) : ''}
            </span>
            <span className="svc-preview__line">{pick(previewService.line)}</span>
            <span className="svc-preview__tag label">
              {previewService.exposed ? pick(ui.exposed) : pick(ui.internal)}
            </span>
          </>
        ) : (
          <span className="svc-preview__hint label">{pick(ui.serviceHint)}</span>
        )}
      </p>

      <div className="services__matrix" data-filtered={filter !== 'all' ? 'true' : 'false'} key={filter}>
        {visibleGroups.map((group) => {
          const members = GROUP_MEMBERS.get(group.id) ?? []
          const index = (GROUP_INDEX.get(group.id) ?? 0) + 1
          const accent = FLASH[GROUP_COLORS[group.id] ?? 'blue']
          let rowCounter = 0
          return (
            <section className="svc-group" key={group.id} aria-labelledby={`svc-grp-${group.id}`}>
              <header className="svc-group__head">
                <p className="svc-group__ref serif">
                  ({String(index).padStart(2, '0')} / {String(groups.length).padStart(2, '0')})
                </p>
                <h3 className="svc-group__title" id={`svc-grp-${group.id}`}>
                  <span
                    className="icon-square svc-group__sq"
                    aria-hidden="true"
                    style={{ '--glyph': accent } as CSSProperties}
                  />
                  {pick(group.label)}
                </h3>
                <p className="svc-group__desc">{pick(group.description)}</p>
              </header>
              <ul className="svc-rows">
                {members.map((service) => {
                  const order = rowCounter
                  rowCounter += 1
                  const marked = SPOTLIGHT.has(service.id)
                  const pinned = pinnedId === service.id
                  return (
                    <li
                      className="svc-row"
                      key={service.id}
                      style={{ '--i': Math.min(order, 14) } as CSSProperties}
                    >
                      <span className="svc-row__mark" aria-hidden="true">
                        {marked ? (
                          <span
                            className="icon-square"
                            style={{ '--glyph': accent } as CSSProperties}
                          />
                        ) : null}
                      </span>
                      <span className="svc-row__body">
                        <button
                          type="button"
                          className={pinned ? 'svc-name is-pinned' : 'svc-name'}
                          aria-pressed={pinned}
                          data-press=""
                          onPointerEnter={(event) => onNameEnter(event, service)}
                          onPointerMove={onNameMove}
                          onPointerLeave={onNameLeave}
                          onFocus={(event) => onNameFocus(service, event.currentTarget)}
                          onBlur={onNameLeave}
                          onClick={() =>
                            setPinnedId((current) => (current === service.id ? null : service.id))
                          }
                        >
                          {service.name}
                        </button>
                        <span className="svc-row__line">{pick(service.line)}</span>
                      </span>
                      <span className="svc-row__marks">
                        {service.exposed ? <span className="svc-tag">{pick(ui.exposed)}</span> : null}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>

      <div className="services__notes">
        <Reveal as="div" block delay={0.1}>
          <p className="label">{pick(site.services.exposedNote)}</p>
        </Reveal>
      </div>

      <div
        className="svc-card"
        ref={cardRef}
        data-on={cardOn && previewService ? 'true' : 'false'}
        aria-hidden="true"
      >
        {previewService ? (
          <>
            <span className="svc-card__tile" style={tileStyle(previewAccent)}>
              {monogram(previewService.name)}
            </span>
            <span className="svc-card__body">
              <span className="svc-card__name">{previewService.name}</span>
              <span className="svc-card__line">{pick(previewService.line)}</span>
              <span className="svc-card__meta">
                <span>{previewGroup ? pick(previewGroup.label) : ''}</span>
                <span>{previewService.exposed ? pick(ui.exposed) : pick(ui.internal)}</span>
              </span>
            </span>
          </>
        ) : null}
      </div>

      <ChapterFoot chapter="services" source={pick(site.services.source)} />
    </section>
  )
}
