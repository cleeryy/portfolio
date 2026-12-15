import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLang } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/motion'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { anchorClick } from '../../lib/anchors'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import MetaPairs from '../../ui/MetaPairs'
import Arrow from '../../ui/Arrow'
import StatusStamp from '../../chrome/StatusStamp'
import ChapterFoot from '../../chrome/ChapterFoot'
import CopyEmail from './CopyEmail'
import './contact.css'

gsap.registerPlugin(ScrollTrigger)

/* ============================================================================
   Contact — chapter 08 on the ink band (v17)
   ----------------------------------------------------------------------------
   Left: giant email + CopyEmail, links, status pairs, back-to-top tail.
   Right: the contact card (`site.contact.fiche`).

   v17 receipt reveal: the paper card is clipped by a circle at its centre
   that grows from 0 to fully covering as the chapter is scrubbed (sticky
   desktop stage with a 640px runway; mobile scrubs the fiche itself as it
   enters). Inside, the ten rows print in sequence (row fades/rises, dotted
   leader extends), then the stamp/perforation, note and barcode. Reversible
   on scroll up. The tilt + pointer physics stay (GSAP quickTo); reduced
   motion skips the mask and timeline entirely.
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
const FICHE = site.contact.fiche
const STATUS = site.contact.status
const EMAIL = inventory.contact.email

export default function Contact() {
  const { pick, lang } = useLang()
  const reduced = useReducedMotion()
  const sectionRef = useRef<HTMLElement | null>(null)
  const ficheRef = useRef<HTMLElement | null>(null)
  const titleLabel = pick(site.contact.title)

  // Tilt + light pointer physics (unchanged from v15; skipped reduced).
  useEffect(() => {
    if (reduced) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    const el = ficheRef.current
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
      gsap.set(el, { clearProps: 'transform' })
    }
  }, [reduced])

  // Receipt reveal: circular mask + sequential rows, scrubbed and reversible.
  useLayoutEffect(() => {
    const section = sectionRef.current
    const fiche = ficheRef.current
    if (!section || !fiche || reduced) return

    const rows = Array.from(fiche.querySelectorAll<HTMLElement>('.fiche__row'))
    const leaders = Array.from(fiche.querySelectorAll<HTMLElement>('.fiche__leader'))
    const footEl = fiche.querySelector<HTMLElement>('.fiche__foot')
    const noteEl = fiche.querySelector<HTMLElement>('.fiche__note')
    const barcodeEl = fiche.querySelector<HTMLElement>('.fiche__barcode')
    const tail = [footEl, noteEl, barcodeEl].filter(Boolean) as HTMLElement[]
    const all = [...rows, ...leaders, ...tail]

    fiche.classList.add('fiche--mask')
    fiche.style.setProperty('--fiche-r', '0px')
    let maxRadius = Math.ceil(Math.hypot(fiche.offsetWidth, fiche.offsetHeight) / 2) + 6

    // Initial print state before the paused timeline is built (a fromTo at a
    // later position does not render its from state until scrubbed).
    gsap.set(rows, { opacity: 0, y: 7 })
    gsap.set(leaders, { scaleX: 0, transformOrigin: '0% 50%' })
    gsap.set(tail, { opacity: 0, y: 6 })

    const proxy = { p: 0 }
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })

    // 1. Circle mask at the card centre, 0 → fully covering.
    tl.fromTo(
      proxy,
      { p: 0 },
      {
        p: 1,
        duration: 0.52,
        ease: 'power2.inOut',
        onUpdate: () => {
          fiche.style.setProperty('--fiche-r', `${(proxy.p * maxRadius).toFixed(1)}px`)
        },
      },
      0,
    )

    // 2. The ten rows print in order (row rises/fades, dotted leader extends).
    const rowStart = 0.17
    const rowDur = 0.045
    const rowStagger = 0.032
    tl.fromTo(
      rows,
      { opacity: 0, y: 7 },
      {
        opacity: 1,
        y: 0,
        duration: rowDur,
        ease: 'power2.out',
        stagger: rowStagger,
      },
      rowStart,
    )
    tl.fromTo(
      leaders,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: rowDur * 1.35,
        ease: 'power2.out',
        stagger: rowStagger,
        transformOrigin: '0% 50%',
      },
      rowStart + 0.012,
    )

    // 3. Stamp/perforation, note, barcode (barcode keeps its .55 final tone).
    const footStart = rowStart + Math.max(0, rows.length - 1) * rowStagger + rowDur + 0.015
    if (footEl) {
      tl.fromTo(
        footEl,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.05, ease: 'power2.out' },
        footStart,
      )
    }
    if (noteEl) {
      tl.fromTo(
        noteEl,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.05, ease: 'power2.out' },
        footStart + 0.04,
      )
    }
    if (barcodeEl) {
      tl.fromTo(
        barcodeEl,
        { opacity: 0, y: 6 },
        { opacity: 0.55, y: 0, duration: 0.05, ease: 'power2.out' },
        footStart + 0.08,
      )
    }

    // Hold the finished state for the last fifth of the scrub.
    tl.to(proxy, { p: 1, duration: 0.2 }, 0.8)

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: section,
        start: 'top top+=12%',
        end: 'bottom bottom',
        scrub: 0.35,
        animation: tl,
        invalidateOnRefresh: true,
      })
      return () => trigger.kill()
    })
    mm.add('(max-width: 767px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: fiche,
        start: 'top 88%',
        end: 'top 32%',
        scrub: 0.35,
        animation: tl,
        invalidateOnRefresh: true,
      })
      return () => trigger.kill()
    })

    const onResize = () => {
      maxRadius = Math.ceil(Math.hypot(fiche.offsetWidth, fiche.offsetHeight) / 2) + 6
      if (tl.progress() > 0.999) fiche.style.setProperty('--fiche-r', `${maxRadius}px`)
    }
    window.addEventListener('resize', onResize)

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!section.isConnected) return
        onResize()
        ScrollTrigger.refresh()
      })
    }

    return () => {
      window.removeEventListener('resize', onResize)
      mm.revert()
      tl.kill()
      fiche.classList.remove('fiche--mask')
      fiche.style.removeProperty('--fiche-r')
      gsap.set(all, { clearProps: 'all' })
    }
  }, [reduced, lang])

  return (
    <section
      className="chapter chapter--ink contact"
      id="contact"
      aria-labelledby="contact-title"
      ref={sectionRef}
    >
      <div className="contact__sticky">
        <div className="chapter__head">
          <Reveal as="div" block delay={0.02} className="chapter__label label">
            <span aria-hidden="true">(</span>
            {titleLabel}
            <span aria-hidden="true">)</span>
          </Reveal>
          <ChapterTitle id="contact-title" text={titleLabel} />
          <Reveal as="div" block delay={0.14} className="chapter__lead">
            <p data-color-scramble>{pick(site.contact.lead)}</p>
          </Reveal>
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

          <aside className="fiche" aria-labelledby="fiche-title" ref={ficheRef}>
            <header className="fiche__head">
              <span className="fiche__place label">{STATUS.place}</span>
              <span className="fiche__date label">{pick(site.readingsSource)}</span>
            </header>

            <p className="fiche__title" id="fiche-title">
              {pick(FICHE.title)}
            </p>

            <dl className="fiche__rows">
              {FICHE.rows.map((row) => (
                <div className="fiche__row" key={pick(row.label)}>
                  <dt className="fiche__key">{pick(row.label)}</dt>
                  <span className="fiche__leader" aria-hidden="true" />
                  <dd className="fiche__value">
                    {typeof row.value === 'string' ? row.value : pick(row.value)}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="fiche__foot">
              <StatusStamp text={pick(FICHE.stamp)} />
              <span className="fiche__perf" aria-hidden="true" />
            </div>

            <p className="fiche__note">{pick(FICHE.foot)}</p>
            <span className="fiche__barcode" aria-hidden="true" />
          </aside>
        </div>

        <ChapterFoot chapter="contact" credit />
      </div>
    </section>
  )
}
