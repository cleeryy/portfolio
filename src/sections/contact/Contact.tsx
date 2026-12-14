import { useLayoutEffect, useRef } from 'react'
import { useLang } from '../../lib/i18n'
import { initSectionRig } from '../../lib/reveal'
import { chapterRef } from '../../lib/chapters'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import SplitText from '../../ui/SplitText'
import { ui } from '../../ui/copy'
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
   Contact — chapter 05, convert
   ----------------------------------------------------------------------------
   Left: the status in four lines (school, start, place, rhythm) and the four
   live addresses (email + copy, github, tryhackme, blog) with dotted leaders.
   The CV slot is filtered out while `contact.cv` is null — hidden, not broken.

   Right: the receipt derived from `site.contact.docket` — six rows, the
   filled total, the `complet` stamp, perforated foot and barcode. It is fed
   out by `data-reveal-print`. The footer wordmark lives in Footer.tsx.
   ========================================================================== */

export default function Contact() {
  const { pick } = useLang()
  const rootRef = useRef<HTMLElement | null>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const rig = initSectionRig(root)
    return () => rig.dispose()
  }, [])

  const status = site.contact.status
  const docket = site.contact.docket
  const links = site.profile.links.filter((link) => link.href !== null)
  const email = inventory.contact.email
  const stampText = pick(docket.stamp)

  return (
    <section className="chapter ct" id="contact" aria-labelledby="contact-title" ref={rootRef}>
      <span className="rig-tick" data-rig-tick="" aria-hidden="true" />

      <div className="chapter__inner">
        <header className="chapter__head">
          <p className="chapter__ref label" data-rig-ref="">
            {chapterRef('contact')}
          </p>
          <SplitText
            as="h2"
            id="contact-title"
            className="chapter__title"
            text={pick(site.contact.title)}
          />
          <p className="chapter__lead" data-reveal-block="">
            {pick(site.contact.lead)}
          </p>
        </header>

        <div className="ct__body">
          <div className="ct__left">
            <dl className="ct__status" data-reveal-block="">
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

            <ul className="ct__links" data-reveal-block="">
              {links.map((link) => {
                const href = link.href ?? undefined
                const external = link.id !== 'email'
                return (
                  <li className="ct__link-row" key={link.id}>
                    <span className="ct__link-key label">{link.label}</span>
                    <a
                      className="ct__link-value"
                      href={href}
                      {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
                    >
                      {link.id === 'email' ? (
                        <MailAddress email={pick(link.note)} />
                      ) : (
                        pick(link.note)
                      )}
                    </a>
                    <span className="leader" aria-hidden="true" />
                    {link.id === 'email' ? (
                      <CopyEmail email={email} />
                    ) : (
                      <span className="ct__link-arrow" aria-hidden="true">
                        ↗
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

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
