import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { inspirations, inspirationsCopy } from '../../content/inspirations'
import { site } from '../../content/site'
import { FLASH, FLASH_ORDER } from '../../lib/palette'
import { fr } from '../../lib/typo'
import { ui } from '../../ui/copy'
import Arrow from '../../ui/Arrow'
import LangSwitch from '../../ui/LangSwitch'
import LegalLinks from '../../ui/LegalLinks'
import RuleLink from '../../ui/RuleLink'
import Cursor from '../../chrome/Cursor'
import '../legal/legal.css'
import './inspirations.css'

/* ============================================================================
   Inspirations — /inspirations reference list
   ----------------------------------------------------------------------------
   A calm paper document in the same DA as the legal pages: the legal shell
   (minimal header, big Instrument Sans title, EB Garamond italic lead, flashed
   ruled blocks, footer) imported from `../legal/legal.css`. One block per
   group in data order, flash square before its `(label)` heading, entries as
   an external link (underlined name + ↗) followed by the factual `what` and a
   smaller muted `take` line. Counts are derived from the data, never written
   by hand. A small nav links the current previews (/v2, /apercu-projets) and
   back to `/`. Document title + canonical follow the route and restore on
   unmount, like Legal.
   ========================================================================== */

const YEAR = 2026
const HOME_TITLE = 'cleeryy · network, security, work'
const SITE_ORIGIN = 'https://cleeryy.com'
const PATH = '/inspirations'

const ENTRY_COUNT = inspirations.groups.reduce((total, group) => total + group.entries.length, 0)
const GROUP_COUNT = inspirations.groups.length

const DOC_TITLE: Bi = { en: 'Inspirations', fr: 'Inspirations' }

const LABELS = {
  label: { en: 'inspirations', fr: 'inspirations' },
  back: { en: 'back to the site', fr: fr('retour au site') },
  previews: { en: 'current previews', fr: fr('aperçus en cours') },
  take: { en: 'what we take', fr: fr('ce qu’on en prend') },
  counts: {
    en: `${ENTRY_COUNT} references, ${GROUP_COUNT} groups`,
    fr: fr(`${ENTRY_COUNT} références, ${GROUP_COUNT} groupes`),
  },
} satisfies Record<string, Bi>

function parisClock(date: Date): { label: string; iso: string } {
  const label = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return { label, iso: date.toISOString() }
}

function InspirationsClock() {
  const [now, setNow] = useState(() => parisClock(new Date()))

  useEffect(() => {
    const tick = () => setNow(parisClock(new Date()))
    const delay = 60_000 - (Date.now() % 60_000)
    let interval = 0
    const timeout = window.setTimeout(() => {
      tick()
      interval = window.setInterval(tick, 60_000)
    }, delay)
    return () => {
      window.clearTimeout(timeout)
      if (interval) window.clearInterval(interval)
    }
  }, [])

  return (
    <p className="legal-header__clock">
      {site.contact.status.place}, France ·{' '}
      <time dateTime={now.iso}>{now.label} CET</time>
    </p>
  )
}

export default function Inspirations() {
  const { pick, lang } = useLang()

  useEffect(() => {
    document.title = `${pick(DOC_TITLE)}, ${site.profile.name}`
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
    const previousCanonical = canonical?.getAttribute('href') ?? null
    const previousOgUrl = ogUrl?.getAttribute('content') ?? null
    canonical?.setAttribute('href', `${SITE_ORIGIN}${PATH}`)
    ogUrl?.setAttribute('content', `${SITE_ORIGIN}${PATH}`)
    return () => {
      document.title = HOME_TITLE
      if (canonical && previousCanonical !== null) canonical.setAttribute('href', previousCanonical)
      if (ogUrl && previousOgUrl !== null) ogUrl.setAttribute('content', previousOgUrl)
    }
  }, [lang, pick])

  return (
    <>
      <div className="legal-page">
        <header className="legal-header">
          <a className="legal-header__brand" href="/" aria-label={`${ui.brand} · ${pick(LABELS.back)}`}>
            <span className="legal-header__mark" aria-hidden="true" />
            <span className="legal-header__word" aria-hidden="true">
              {ui.brand}
            </span>
          </a>
          <InspirationsClock />
          <LangSwitch className="legal-header__lang" />
        </header>

        <main className="legal" id="inspirations-main">
          <header className="legal__head">
            <p className="legal__label">
              <span aria-hidden="true">(</span>
              {pick(LABELS.label)}
              <span aria-hidden="true">)</span>
            </p>
            <h1 className="legal__title">{pick(inspirationsCopy.title)}</h1>
            <p className="legal__lead">{pick(inspirationsCopy.lead)}</p>
            <p className="legal__updated">{pick(inspirationsCopy.note)}</p>
            <p className="inspirations__counts">{pick(LABELS.counts)}</p>
          </header>

          <div className="legal__blocks">
            {inspirations.groups.map((group, index) => {
              const accent = FLASH[FLASH_ORDER[index % FLASH_ORDER.length]]
              const headingId = `inspirations-${group.id}`
              return (
                <section className="legal__block" key={group.id} aria-labelledby={headingId}>
                  <div className="legal__block-head">
                    <span
                      className="legal__square"
                      aria-hidden="true"
                      style={{ '--glyph': accent } as CSSProperties}
                    />
                    <h2 className="legal__block-title" id={headingId}>
                      <span aria-hidden="true">(</span>
                      {pick(group.label)}
                      <span aria-hidden="true">)</span>
                    </h2>
                  </div>
                  <div className="legal__block-body">
                    <ul className="inspirations__list">
                      {group.entries.map((entry) => (
                        <li className="inspirations__entry" key={entry.url}>
                          <a
                            className="inspirations__link"
                            href={entry.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <span className="inspirations__name">{entry.name}</span>
                            <Arrow dir="external" className="inspirations__arrow" />
                          </a>
                          <p className="inspirations__what">{pick(entry.what)}</p>
                          {entry.take ? (
                            <p className="inspirations__take">
                              <span className="inspirations__take-label">{pick(LABELS.take)}</span>
                              {' · '}
                              {pick(entry.take)}
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>
              )
            })}
          </div>

          <div className="inspirations__nav">
            <RuleLink href="/" dir="left" wide className="legal__action">
              {pick(LABELS.back)}
            </RuleLink>
            <p className="inspirations__previews">
              <span className="inspirations__previews-label">{pick(LABELS.previews)}</span>
              <a className="inspirations__preview-link" href="/v2">
                /v2
              </a>
              <a className="inspirations__preview-link" href="/apercu-projets">
                /apercu-projets
              </a>
            </p>
          </div>
        </main>

        <footer className="legal-footer">
          <span className="legal-footer__copy">© {YEAR}</span>
          <LegalLinks />
        </footer>
      </div>
      <Cursor />
    </>
  )
}
