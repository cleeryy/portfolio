import { useEffect, useRef, useState } from 'react'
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
import ChapterFoot from '../../chrome/ChapterFoot'
import './lab.css'

/* ============================================================================
   Lab — chapter 03: the application path explorer (v15)
   ----------------------------------------------------------------------------
   Left: the seven stations a request crosses, drawn as one pipeline; the
   active route lights its stops and dims the others. Right: the ten demos
   (real services from `services.ts`) as an index; hover, focus or tap one to
   light its route and read its name, line, host, kind and group. A small card
   follows the cursor on a fine pointer; the readout is the touch and keyboard
   answer, live and always visible. Default: immich.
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
  const [cardOn, setCardOn] = useState(false)
  const cardRef = useRef<HTMLDivElement | null>(null)

  const demo = demos[active] ?? demos[0]
  const service = SERVICE_BY_ID.get(demo.serviceId)
  const group = service ? GROUP_BY_ID.get(service.group) : undefined
  const routeLabel = demo.route
    .map((id) => {
      const station = STATION_BY_ID.get(id)
      return station ? pick(station.label) : id
    })
    .join(' → ')

  useEffect(() => {
    const hide = () => setCardOn(false)
    window.addEventListener('scroll', hide, { passive: true })
    return () => window.removeEventListener('scroll', hide)
  }, [])

  const placeCard = (px: number, py: number) => {
    const el = cardRef.current
    if (!el) return
    const box = el.getBoundingClientRect()
    const w = box.width || 264
    const h = Math.max(box.height, 150)
    let left = px + 18
    let top = py + 18
    if (left + w > window.innerWidth - 12) left = px - w - 18
    if (top + h > window.innerHeight - 12) top = py - h - 18
    left = Math.max(12, Math.min(left, window.innerWidth - w - 12))
    top = Math.max(12, Math.min(top, window.innerHeight - h - 12))
    el.style.transform = `translate3d(${left}px, ${top}px, 0)`
  }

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
              const on = index === active
              const accent = groupColor(row.serviceId)
              return (
                <li key={row.serviceId}>
                  <button
                    type="button"
                    className={on ? 'path-row is-active' : 'path-row'}
                    aria-pressed={on}
                    data-press=""
                    style={{ '--glyph': accent } as CSSProperties}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'touch') return
                      select(index)
                      setCardOn(true)
                      placeCard(event.clientX, event.clientY)
                    }}
                    onPointerMove={(event) => {
                      if (event.pointerType === 'touch') return
                      placeCard(event.clientX, event.clientY)
                    }}
                    onPointerLeave={() => setCardOn(false)}
                    onFocus={() => select(index)}
                    onBlur={() => setCardOn(false)}
                    onClick={() => {
                      select(index)
                      setCardOn(false)
                    }}
                  >
                    <span className="path-row__num serif">{pad2(index + 1)}</span>
                    <span className="path-row__glyph" aria-hidden="true" />
                    <span className="path-row__name">{rowService?.name ?? row.serviceId}</span>
                    <span className="path-row__kind serif">{pick(row.kind)}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="lab__readout" aria-live="polite" aria-atomic="true">
            <p className="lab__demo-name">{service?.name ?? demo.serviceId}</p>
            <p className="lab__demo-line">{service ? pick(service.line) : ''}</p>
            <dl className="lab__demo-meta">
              <div>
                <dt className="label">{pick(ui.host)}</dt>
                <dd>{pick(demo.host)}</dd>
              </div>
              <div>
                <dt className="label">{pick(ui.kind)}</dt>
                <dd>{pick(demo.kind)}</dd>
              </div>
              <div>
                <dt className="label">{pick(ui.group)}</dt>
                <dd>{group ? pick(group.label) : ''}</dd>
              </div>
            </dl>
            <p className="lab__route">
              <span className="label">{pick(ui.route)}</span>
              <span>{routeLabel}</span>
            </p>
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

      <div className="lab-card" ref={cardRef} data-on={cardOn ? 'true' : 'false'} aria-hidden="true">
        <span className="lab-card__head">
          <span
            className="lab-card__glyph"
            style={{ '--glyph': groupColor(demo.serviceId) } as CSSProperties}
          />
          <span className="lab-card__name">{service?.name ?? demo.serviceId}</span>
          <span className="lab-card__kind serif">{pick(demo.kind)}</span>
        </span>
        <span className="lab-card__line">{service ? pick(service.line) : ''}</span>
        <span className="lab-card__meta">
          <span>{pick(demo.host)}</span>
          <span>{group ? pick(group.label) : ''}</span>
        </span>
      </div>

      <ChapterFoot chapter="lab" source={pick(site.lab.source)} />
    </section>
  )
}
