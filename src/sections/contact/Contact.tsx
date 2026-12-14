import { useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../../lib/i18n'
import { initChapterReveal } from '../../lib/reveal'
import { chapterRef } from '../../lib/chapters'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import Arrow from '../../ui/Arrow'
import StatusStamp from '../../chrome/StatusStamp'
import CopyEmail from './CopyEmail'
import './contact.css'

/** Break the address after the `@` instead of mid-word at 390px. */
function MailAddress({ email }: { email: string }) {
  const at = email.lastIndexOf('@')
  if (at < 1) return <>{email}</>
  return (
    <>
      {email.slice(0, at)}
      <wbr />@{email.slice(at + 1)}
    </>
  )
}

/* ============================================================================
   Contact — chapter 05, three full-width accordion bands + receipt
   ----------------------------------------------------------------------------
   Band 1 (maroon/orange) CONTACT: email + copier + socials.
   Band 2 (ming/cream) CV: cv (pdf) — only rendered when contact.cv exists.
   Band 3 (tan/black) ALTERNANCE: the four status lines.
   Below: the cream receipt (derived docket, total la lettre 01, complet stamp,
   perforated foot, barcode) printed on arrival.
   ========================================================================== */

export default function Contact() {
  const { pick } = useLang()
  const rootRef = useRef<HTMLElement | null>(null)
  const [open, setOpen] = useState<number | null>(0)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    return initChapterReveal(root)
  }, [])

  const status = site.contact.status
  const docket = site.contact.docket
  const links = site.profile.links.filter((link) => link.href !== null)
  const emailLink = links.find((link) => link.id === 'email')
  const cvLink = links.find((link) => link.id === 'cv')
  const socials = links.filter((link) => link.id !== 'email' && link.id !== 'cv')
  const email = inventory.contact.email
  const stampText = pick(docket.stamp)
  const cvLabel = cvLink?.label ?? 'cv'

  const toggle = (index: number) => {
    setOpen((previous) => (previous === index ? null : index))
  }

  const panelProps = (index: number) => {
    const isOpen = open === index
    return {
      className: 'ct__panel',
      id: `ct-panel-${index}`,
      'data-open': isOpen ? 'true' : 'false',
      'aria-hidden': !isOpen,
      inert: !isOpen,
    } as const
  }

  return (
    <section className="chapter ct" id="contact" aria-labelledby="contact-title" ref={rootRef}>
      <div className="chapter__reveal">
        <div className="ct__top">
          <p className="chapter__ref label">{chapterRef('contact')}</p>
          <p className="chapter__lead ct__lead" data-reveal-block="">
            {pick(site.contact.lead)}
          </p>
        </div>

        <div className="ct__bands">
          <div className="ct__band ct__band--contact" data-open={open === 0 ? 'true' : 'false'}>
            <h2 className="ct__band-heading" id="contact-title">
              <button
                type="button"
                className="ct__band-btn"
                aria-expanded={open === 0}
                aria-controls="ct-panel-0"
                onClick={() => toggle(0)}
              >
                <span className="ct__band-word">{pick(site.contact.title)}</span>
                <Arrow className="ct__band-arrow" />
              </button>
            </h2>

            <div {...panelProps(0)}>
              <div className="ct__panel-inner">
                <div className="ct__panel-content ct__contact">
                  <div className="ct__email-row">
                    {emailLink?.href ? (
                      <a className="ct__email underline" href={emailLink.href}>
                        <MailAddress email={pick(emailLink.note)} />
                      </a>
                    ) : null}
                    <CopyEmail email={email} />
                  </div>

                  <ul className="ct__socials">
                    {socials.map((link) =>
                      link.href ? (
                        <li className="ct__social-row" key={link.id}>
                          <span className="label ct__social-label">{link.label}</span>
                          <a
                            className="ct__social-link underline"
                            href={link.href}
                            target="_blank"
                            rel="noreferrer"
                          >
                            {pick(link.note)}
                          </a>
                        </li>
                      ) : null,
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {cvLink?.href ? (
            <div className="ct__band ct__band--cv" data-open={open === 1 ? 'true' : 'false'}>
              <p className="ct__band-heading">
                <button
                  type="button"
                  className="ct__band-btn"
                  aria-expanded={open === 1}
                  aria-controls="ct-panel-1"
                  onClick={() => toggle(1)}
                >
                  <span className="ct__band-word">{cvLabel}</span>
                  <Arrow className="ct__band-arrow" />
                </button>
              </p>

              <div {...panelProps(1)}>
                <div className="ct__panel-inner">
                  <div className="ct__panel-content">
                    <div className="ct__cv-card">
                      <a
                        className="rect-btn rect-btn--black"
                        href={cvLink.href}
                        target="_blank"
                        rel="noreferrer"
                        download
                      >
                        <span>{pick(ui.cvPdf)}</span>
                        <Arrow />
                      </a>
                      <span className="label ct__cv-note">{pick(ui.cvNoteShort)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="ct__band ct__band--status" data-open={open === 2 ? 'true' : 'false'}>
            <p className="ct__band-heading">
              <button
                type="button"
                className="ct__band-btn"
                aria-expanded={open === 2}
                aria-controls="ct-panel-2"
                onClick={() => toggle(2)}
              >
                <span className="ct__band-word">{pick(ui.bandStatus)}</span>
                <Arrow className="ct__band-arrow" />
              </button>
            </p>

            <div {...panelProps(2)}>
              <div className="ct__panel-inner">
                <div className="ct__panel-content">
                  <dl className="ct__status">
                    <div className="ct__status-row">
                      <dt className="label">{pick(ui.school)}</dt>
                      <dd className="mono">{status.school}</dd>
                    </div>
                    <div className="ct__status-row">
                      <dt className="label">{pick(ui.start)}</dt>
                      <dd className="mono">{pick(status.start)}</dd>
                    </div>
                    <div className="ct__status-row">
                      <dt className="label">{pick(ui.place)}</dt>
                      <dd className="mono">{status.place}</dd>
                    </div>
                    <div className="ct__status-row">
                      <dt className="label">{pick(ui.rhythm)}</dt>
                      <dd className="mono">{pick(status.rhythm)}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="ct__after">
          <aside className="receipt" aria-labelledby="receipt-title" data-reveal-print="">
            <header className="receipt__head">
              <span className="label receipt__place">{status.place}</span>
            </header>

            <p className="receipt__title" id="receipt-title">
              {pick(docket.title)}
            </p>

            <dl className="receipt__rows">
              {docket.rows.map((row) => (
                <div className="receipt__row" key={pick(row.label)}>
                  <dt className="receipt__key label">{pick(row.label)}</dt>
                  <span className="leader" aria-hidden="true" />
                  <dd className="receipt__value mono">{row.value}</dd>
                </div>
              ))}
            </dl>

            <p className="receipt__total mono">
              <span>{pick(docket.total.label)}</span>
              <span>{docket.total.value}</span>
            </p>

            <div className="receipt__foot">
              <StatusStamp text={stampText} accent={stampText} />
              <span className="receipt__perf" aria-hidden="true" />
            </div>

            <p className="receipt__note label">{pick(docket.foot)}</p>
            <span className="receipt__barcode" aria-hidden="true" />
          </aside>
        </div>
      </div>
    </section>
  )
}
