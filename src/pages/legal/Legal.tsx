import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import type { LegalDoc } from '../../content/legal'
import { site } from '../../content/site'
import { FLASH, FLASH_ORDER } from '../../lib/palette'
import { ui } from '../../ui/copy'
import LangSwitch from '../../ui/LangSwitch'
import LegalLinks from '../../ui/LegalLinks'
import RuleLink from '../../ui/RuleLink'
import Cursor from '../../chrome/Cursor'
import './legal.css'

/* ============================================================================
   Legal — the two legal pages (/mentions-legales, /confidentialite)
   ----------------------------------------------------------------------------
   A calm paper document in the same DA as the main sheet: same grid margins,
   ink on paper, Instrument Sans title + EB Garamond italic lead, flash square
   before each ruled block, typing labels in parentheses. Minimal header:
   wordmark to `/`, Toulouse clock, LangSwitch. No loader, no menu, no trail.
   Document title + canonical follow the page and the active language.
   ========================================================================== */

const AUTHOR = 'Cléry Arque-Ferradou'
const YEAR = 2026
const HOME_TITLE = 'cleeryy · network, security, work'
const SITE_ORIGIN = 'https://cleeryy.com'

function parisClock(date: Date): { label: string; iso: string } {
  const label = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return { label, iso: date.toISOString() }
}

function LegalClock() {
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

type LegalProps = {
  doc: LegalDoc
}

export default function Legal({ doc }: LegalProps) {
  const { pick, lang } = useLang()

  useEffect(() => {
    document.title = `${pick(doc.title)}, ${AUTHOR}`
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
    const previousCanonical = canonical?.getAttribute('href') ?? null
    const previousOgUrl = ogUrl?.getAttribute('content') ?? null
    canonical?.setAttribute('href', `${SITE_ORIGIN}${doc.path}`)
    ogUrl?.setAttribute('content', `${SITE_ORIGIN}${doc.path}`)
    return () => {
      document.title = HOME_TITLE
      if (canonical && previousCanonical !== null) canonical.setAttribute('href', previousCanonical)
      if (ogUrl && previousOgUrl !== null) ogUrl.setAttribute('content', previousOgUrl)
    }
  }, [doc, lang, pick])

  return (
    <>
      <div className="legal-page">
        <header className="legal-header">
          <a className="legal-header__brand" href="/" aria-label={`${ui.brand} · ${pick(doc.back)}`}>
            <span className="legal-header__mark" aria-hidden="true" />
            <span className="legal-header__word" aria-hidden="true">
              {ui.brand}
            </span>
          </a>
          <LegalClock />
          <LangSwitch className="legal-header__lang" />
        </header>

        <main className="legal" id="legal-main">
          <header className="legal__head">
            <p className="legal__label">
              <span aria-hidden="true">(</span>
              {pick(doc.label)}
              <span aria-hidden="true">)</span>
            </p>
            <h1 className="legal__title">{pick(doc.title)}</h1>
            <p className="legal__lead">{pick(doc.lead)}</p>
            <p className="legal__updated">{pick(doc.updated)}</p>
          </header>

          <div className="legal__blocks">
            {doc.sections.map((section, index) => {
              const accent = FLASH[FLASH_ORDER[index % FLASH_ORDER.length]]
              const headingId = `legal-${doc.id}-${index}`
              return (
                <section className="legal__block" key={pick(section.label)} aria-labelledby={headingId}>
                  <div className="legal__block-head">
                    <span
                      className="legal__square"
                      aria-hidden="true"
                      style={{ '--glyph': accent } as CSSProperties}
                    />
                    <h2 className="legal__block-title" id={headingId}>
                      <span aria-hidden="true">(</span>
                      {pick(section.label)}
                      <span aria-hidden="true">)</span>
                    </h2>
                  </div>
                  <div className="legal__block-body">
                    {section.paragraphs.map((paragraph, paragraphIndex) => (
                      <p key={paragraphIndex}>{pick(paragraph)}</p>
                    ))}
                    {section.list ? (
                      <ul className="legal__list">
                        {section.list.map((item, itemIndex) => (
                          <li key={itemIndex}>{pick(item)}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </section>
              )
            })}
            <p className="legal__notice">{pick(doc.notice)}</p>
          </div>

          <div className="legal__actions">
            <RuleLink
              href={doc.backHref}
              dir="left"
              wide
              className="legal__action legal__action--back"
            >
              {pick(doc.back)}
            </RuleLink>
            <RuleLink href={doc.other.href} dir="right" wide className="legal__action">
              {pick(doc.other.label)}
            </RuleLink>
          </div>
        </main>

        <footer className="legal-footer">
          <span className="legal-footer__copy">© {YEAR}</span>
          <LegalLinks current={doc.id} />
        </footer>
      </div>
      <Cursor />
    </>
  )
}
