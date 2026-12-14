import { useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { services, groups, spotlight, serviceTotals } from '../../content/services'
import type { ServiceGroupId } from '../../content/services'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { FLASH, GROUP_COLORS } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import Roll from '../../ui/Roll'
import ChapterFoot from '../../chrome/ChapterFoot'
import './services.css'

/* ============================================================================
   Services — chapter 03: the 47-service matrix in 7 groups
   ----------------------------------------------------------------------------
   Filter chips: Tous + 7 groups (colour square + count). One interaction only:
   the group filter. 2-column matrix on desktop, big rolling counter, spotlight
   services wear a coloured square, exposed/stopped markers are written words.
   ========================================================================== */

type Filter = 'all' | ServiceGroupId

const SPOTLIGHT = new Set(spotlight)
const GROUP_INDEX = new Map(groups.map((group, index) => [group.id, index]))
const GROUP_MEMBERS = new Map<ServiceGroupId, typeof services>()
for (const group of groups) {
  GROUP_MEMBERS.set(
    group.id,
    services.filter((service) => service.group === group.id),
  )
}

export default function Services() {
  const { pick } = useLang()
  const [filter, setFilter] = useState<Filter>('all')

  const visibleGroups = useMemo(
    () => (filter === 'all' ? groups : groups.filter((group) => group.id === filter)),
    [filter],
  )
  const count = useMemo(
    () =>
      visibleGroups.reduce((sum, group) => sum + (GROUP_MEMBERS.get(group.id)?.length ?? 0), 0),
    [visibleGroups],
  )

  const titleLabel = pick(site.services.title)

  return (
    <section className="chapter services" id="services" aria-labelledby="services-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label"><span aria-hidden="true">(</span>
            {titleLabel}
            <span aria-hidden="true">)</span></Reveal>
        <ChapterTitle id="services-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead"><p data-color-scramble>{pick(site.services.lead)}</p></Reveal>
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
            <span className="chip__sq" aria-hidden="true" style={{ '--glyph': 'var(--ink)' } as CSSProperties} />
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
                        <span className="svc-row__name">{service.name}</span>
                        <span className="svc-row__line">{pick(service.line)}</span>
                      </span>
                      <span className="svc-row__marks">
                        {service.exposed ? (
                          <span className="svc-tag">{pick(ui.exposed)}</span>
                        ) : null}
                        {service.status === 'stopped' ? (
                          <span className="svc-tag svc-tag--stopped">{pick(ui.stopped)}</span>
                        ) : null}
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
        <Reveal as="div" block delay={0.16}>
          <p className="label">{pick(site.services.stoppedNote)}</p>
        </Reveal>
      </div>

      <ChapterFoot chapter="services" source={pick(site.services.source)} />
    </section>
  )
}
