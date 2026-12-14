import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { anchorClick } from '../../lib/anchors'
import { effectiveReduced } from '../../lib/motion'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import MetaPairs from '../../ui/MetaPairs'
import Arrow from '../../ui/Arrow'
import StatusStamp from '../../chrome/StatusStamp'
import ChapterFoot from '../../chrome/ChapterFoot'
import CopyEmail from './CopyEmail'
import './contact.css'

/* ============================================================================
   Contact — chapter 07 on the ink band
   ----------------------------------------------------------------------------
   Giant email + CopyEmail, CV/GitHub/THM/Blog links, status 4 lines, tilted
   paper receipt with light pointer physics (GSAP quickTo; static under
   reduced motion), back-to-top tail, credit + source.
   ========================================================================== */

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

const LINKS = site.contact.links
const EMAIL_LINK = LINKS.find((link) => link.id === 'email')
const CV_LINK = LINKS.find((link) => link.id === 'cv')
const SOCIALS = LINKS.filter((link) => link.id !== 'email' && link.id !== 'cv')
const DOCKET = site.contact.docket
const STATUS = site.contact.status
const EMAIL = inventory.contact.email

export default function Contact() {
  const { pick } = useLang()
  const receiptRef = useRef<HTMLElement | null>(null)
  const titleLabel = pick(site.contact.title)

  useEffect(() => {
    if (effectiveReduced()) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = receiptRef.current
    if (!el) return
    gsap.set(el, { rotation: -1.5, y: 0 })
    const rot = gsap.quickTo(el, 'rotation', { duration: 0.6, ease: 'power3.out' })
    const shiftY = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const nx = (event.clientX / window.innerWidth - 0.5) * 2
      const ny = (event.clientY / window.innerHeight - 0.5) * 2
      rot(-1.5 + nx * 1.1)
      shiftY(ny * 4)
    }
    const onLeave = () => {
      rot(-1.5)
      shiftY(0)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      gsap.killTweensOf(el)
    }
  }, [])

  return (
    <section className="chapter chapter--ink contact" id="contact" aria-labelledby="contact-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label"><span aria-hidden="true">(</span>
            {titleLabel}
            <span aria-hidden="true">)</span></Reveal>
        <ChapterTitle id="contact-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead"><p data-color-scramble>{pick(site.contact.lead)}</p></Reveal>
      </div>

      <div className="contact__grid">
        <div className="contact__left">
          <Reveal delay={0.18}>
            {EMAIL_LINK?.href ? (
              <a
                className="contact__email"
                href={EMAIL_LINK.href}
                data-color-scramble
                data-press=""
              >
                <MailAddress email={EMAIL} />
              </a>
            ) : null}
          </Reveal>

          <Reveal as="div" block delay={0.24}>
            <div className="contact__copy-row">
              <CopyEmail email={EMAIL} />
            </div>
          </Reveal>

          <Reveal as="div" block delay={0.3}>
            <ul className="contact__links">
              {CV_LINK?.href ? (
                <li>
                  <a
                    className="contact__link"
                    href={CV_LINK.href}
                    target="_blank"
                    rel="noreferrer"
                    download
                    data-press=""
                  >
                    <span>{pick(ui.cvPdf)}</span>
                    <Arrow dir="external" />
                  </a>
                </li>
              ) : null}
              {SOCIALS.map((link) =>
                link.href ? (
                  <li key={link.id}>
                    <a
                      className="contact__link"
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      data-press=""
                    >
                      <span>{link.label}</span>
                      <Arrow dir="external" />
                    </a>
                  </li>
                ) : null,
              )}
            </ul>
          </Reveal>

          <MetaPairs
            className="contact__status"
            revealFrom={0.34}
            items={[
              { label: pick(ui.school), value: STATUS.school },
              { label: pick(ui.start), value: pick(STATUS.start) },
              { label: pick(ui.place), value: STATUS.place },
              { label: pick(ui.rhythm), value: pick(STATUS.rhythmLong) },
            ]}
          />

          <div className="contact__tail-wrap">
            <a className="contact__tail" href="#cover" onClick={anchorClick('cover')} data-press="">
              <span className="contact__rope" aria-hidden="true" />
              <span className="contact__knot" aria-hidden="true" />
              <span className="contact__tail-label">{pick(ui.backToTop)}</span>
              <Arrow dir="up" />
            </a>
          </div>
        </div>

        <aside
          className="receipt"
          aria-labelledby="receipt-title"
          ref={receiptRef}
          data-reveal-print=""
        >
          <header className="receipt__head">
            <span className="receipt__place label">{STATUS.place}</span>
            <span className="receipt__date label">{pick(site.readingsSource)}</span>
          </header>

          <p className="receipt__title" id="receipt-title">
            {pick(DOCKET.title)}
          </p>

          <dl className="receipt__rows">
            {DOCKET.rows.map((row) => (
              <div className="receipt__row" key={pick(row.label)}>
                <dt className="receipt__key">{pick(row.label)}</dt>
                <span className="receipt__leader" aria-hidden="true" />
                <dd className="receipt__value">{row.value}</dd>
              </div>
            ))}
          </dl>

          <p className="receipt__total">
            <span>{pick(DOCKET.total.label)}</span>
            <span>{DOCKET.total.value}</span>
          </p>

          <div className="receipt__foot">
            <StatusStamp text={pick(DOCKET.stamp)} />
            <span className="receipt__perf" aria-hidden="true" />
          </div>

          <p className="receipt__note">{pick(DOCKET.foot)}</p>
          <span className="receipt__barcode" aria-hidden="true" />
        </aside>
      </div>

      <ChapterFoot chapter="contact" credit source={pick(site.contact.source)} />
    </section>
  )
}
