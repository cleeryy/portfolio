import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { site } from '../../content/site'
import { demos, stations } from '../../content/paths'
import type { PathStationId } from '../../content/paths'
import { groups, services } from '../../content/services'
import { ui } from '../../ui/copy'
import { FLASH, GROUP_COLORS } from '../../lib/palette'
import type { FlashName } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import ServiceIcon from '../../ui/ServiceIcon'
import ChapterFoot from '../../chrome/ChapterFoot'
import './lab.css'

/* ============================================================================
   Lab — chapter 03: the application path explorer (v19)
   ----------------------------------------------------------------------------
   Left: the seven stations a request crosses, drawn as one pipeline; the
   active route lights its stops and dims the others. Right: the ten demos
   (real services from `services.ts`) as an index; hover, focus or tap one to
   light its route and read its name, line, host, kind, group and route below.

   v19: the cursor-following card is gone. The readout is one persistent
   aria-live region; its atoms (name, line, host, kind, group, route) re-mount
   per demo and enter with a short masked slide, staggered 38 ms. Rows carry
   the real service icon (mask tile) or the monogram fallback.
   ========================================================================== */

const STATION_COLORS: Record<PathStationId, FlashName> = {
  internet: 'blue',
  firewall: 'red',
  proxy: 'yellow',
  sso: 'pink',
  bastion: 'cyan',
  cluster: 'olive',
  vps: 'blue',
}

const SERVICE_BY_ID = new Map(services.map((service) => [service.id, service]))
const GROUP_BY_ID = new Map(groups.map((group) => [group.id, group]))
const STATION_BY_ID = new Map(stations.map((station) => [station.id, station]))
const DEFAULT_INDEX = Math.max(
  0,
  demos.findIndex((demo) => demo.serviceId === 'immich'),
)

const pad2 = (value: number) => String(value).padStart(2, '0')

function groupColor(serviceId: string | undefined): string {
  const service = serviceId ? SERVICE_BY_ID.get(serviceId) : undefined
  return FLASH[GROUP_COLORS[service?.group ?? 'ops'] ?? 'blue']
}

export default function Lab() {
  const { pick } = useLang()
  const [active, setActive] = useState(DEFAULT_INDEX)

  const demo = demos[active] ?? demos[0]
  const service = SERVICE_BY_ID.get(demo.serviceId)
  const iconService = { name: service?.name ?? demo.serviceId, icon: service?.icon ?? null }
  const group = service ? GROUP_BY_ID.get(service.group) : undefined
  const accent = groupColor(demo.serviceId)
  const routeLabel = demo.route
    .map((id) => {
      const station = STATION_BY_ID.get(id)
      return station ? pick(station.label) : id
    })
    .join(' → ')

  const select = (index: number) => setActive(index)

  return (
    <section className="chapter lab" id="lab" aria-labelledby="lab-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label">
          <span aria-hidden="true">(</span>
          {pick(site.lab.title)}
          <span aria-hidden="true">)</span>
        </Reveal>
        <ChapterTitle id="lab-title" text={pick(site.lab.title)} />
        <Reveal as="div" block delay={0.14} className="chapter__lead">
          <p data-color-scramble>{pick(site.lab.lead)}</p>
        </Reveal>
      </div>

      <div className="lab__stage">
        <div className="lab__path">
          <div className="lab__path-head">
            <p className="label lab__path-title">{pick(ui.requestPath)}</p>
            <p className="label lab__path-hint">{pick(ui.requestHint)}</p>
          </div>

          <ol className="path">
            {stations.map((station, index) => {
              const on = demo.route.includes(station.id)
              return (
                <li className="path__stop" data-on={on ? 'true' : 'false'} key={station.id}>
                  <span className="path__num serif">{pad2(index + 1)}</span>
                  <span
                    className="path__node"
                    aria-hidden="true"
                    style={{ '--glyph': FLASH[STATION_COLORS[station.id]] } as CSSProperties}
                  />
                  <span className="path__body">
                    <span className="path__label">{pick(station.label)}</span>
                    <span className="path__note">{pick(station.note)}</span>
                  </span>
                </li>
              )
            })}
          </ol>

          <p className="lab__figure-note label">{pick(site.lab.map.note)}</p>
        </div>

        <div className="lab__demos">
          <ul className="path-index" aria-label={pick(ui.requestPath)}>
            {demos.map((row, index) => {
              const rowService = SERVICE_BY_ID.get(row.serviceId)
              const rowIcon = { name: rowService?.name ?? row.serviceId, icon: rowService?.icon ?? null }
              const on = index === active
              const rowAccent = groupColor(row.serviceId)
              return (
                <li key={row.serviceId}>
                  <button
                    type="button"
                    className={on ? 'path-row is-active' : 'path-row'}
                    aria-pressed={on}
                    data-press=""
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch') select(index)
                    }}
                    onFocus={() => select(index)}
                    onClick={() => select(index)}
                  >
                    <span className="path-row__num serif">{pad2(index + 1)}</span>
                    <ServiceIcon
                      service={rowIcon}
                      accent={rowAccent}
                      className="path-row__icon"
                    />
                    <span className="path-row__name">{rowIcon.name}</span>
                    <span className="path-row__kind serif">{pick(row.kind)}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="lab__readout" aria-live="polite" aria-atomic="true">
            <div className="lab__readout-inner" key={demo.serviceId}>
              <div className="lab__demo-head lab-swap" style={{ '--i': 0 } as CSSProperties}>
                <span className="lab-swap__in lab__demo-head-in">
                  <ServiceIcon
                    service={iconService}
                    accent={accent}
                    className="lab__demo-icon"
                  />
                  <span className="lab__demo-name">{iconService.name}</span>
                </span>
              </div>

              <p className="lab__demo-line lab-swap" style={{ '--i': 1 } as CSSProperties}>
                <span className="lab-swap__in">{service ? pick(service.line) : ''}</span>
              </p>

              <dl className="lab__demo-meta">
                <div className="lab__meta-item" style={{ '--i': 2 } as CSSProperties}>
                  <dt className="label">{pick(ui.host)}</dt>
                  <dd>{pick(demo.host)}</dd>
                </div>
                <div className="lab__meta-item" style={{ '--i': 3 } as CSSProperties}>
                  <dt className="label">{pick(ui.kind)}</dt>
                  <dd>{pick(demo.kind)}</dd>
                </div>
                <div className="lab__meta-item" style={{ '--i': 4 } as CSSProperties}>
                  <dt className="label">{pick(ui.group)}</dt>
                  <dd>{group ? pick(group.label) : ''}</dd>
                </div>
              </dl>

              <p className="lab__route lab-swap" style={{ '--i': 5 } as CSSProperties}>
                <span className="lab-swap__in">
                  <span className="label">{pick(ui.route)}</span>
                  <span>{routeLabel}</span>
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="lab__readings">
        <Reveal as="div" block delay={0.18} className="lab__hosts-wrap">
          <p className="lab__hosts">{pick(site.lab.hosts)}</p>
        </Reveal>
        <dl className="lab__numbers" data-color-scramble>
          {site.lab.numbers.map((reading, index) => (
            <div
              className="lab__number"
              key={pick(reading.label)}
              style={{ '--d': `${0.2 + index * 0.04}s` } as CSSProperties}
            >
              <dt className="label">{pick(reading.label)}</dt>
              <dd>
                <span className="lab__value">{reading.value}</span>
                <span className="lab__note">{pick(reading.note)}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <ChapterFoot chapter="lab" />
    </section>
  )
}
