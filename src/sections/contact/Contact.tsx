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

type Timeline = ReturnType<typeof gsap.timeline>

/* ============================================================================
   Contact — chapter 08 on the ink band (v20 estimate print)
   ----------------------------------------------------------------------------
   Left: giant email + CopyEmail, links, status pairs, back-to-top tail.
   Right: the contact card (`site.contact.fiche`), now printing like an
   estimate receipt.

   v20 receipt reveal: the circular mask is gone. The paper slip is revealed
   top→bottom with a scroll-scrubbed clip-path:
     inset(0 0 calc((1 - q) * 100%) 0)
   where q is the scrub progress (0→1). Each row and its dotted leader start
   printing when the sweep reaches its measured offset in the slip; the
   stamp/perforation, note and barcode follow last. Reversible on scroll up.
   The tilt + pointer physics stay (GSAP quickTo); reduced motion skips the
   clip + timeline entirely and keeps the static final slip in normal flow.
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

/** Share of the scrub spent sweeping the clip; the rest holds the print. */
const SWEEP = 0.86
const ROW_DUR = 0.05
const LEADER_DUR = 0.07
const TAIL_DUR = 0.05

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

  // Receipt print: top→bottom clip-path sweep + rows/leaders/tail, scrubbed.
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

    fiche.classList.add('fiche--print')
    fiche.style.setProperty('--fiche-q', '0')

    const proxy = { q: 0 }
    let disposeTriggers: (() => void) | null = null
    let cancelled = false

    const writeClip = () => {
      fiche.style.setProperty('--fiche-q', proxy.q.toFixed(4))
    }

    const createTimeline = (): Timeline => {
      proxy.q = 0
      writeClip()

      // Reset every atom before measuring, so the first paint cannot flash
      // printed rows under a closed clip.
      gsap.set(rows, { opacity: 0, y: 7 })
      gsap.set(leaders, { scaleX: 0, transformOrigin: '0% 50%' })
      gsap.set(tail, { opacity: 0, y: 6 })

      const height = Math.max(1, fiche.offsetHeight)
      /** When the sweeping clip line reaches this atom's top edge. */
      const at = (el: HTMLElement) =>
        Math.max(0.015, Math.min(0.82, (el.offsetTop / height) * SWEEP - 0.008))

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'none' },
        onUpdate: writeClip,
      })

      // 1. Print sweep: q 0 → 1 over SWEEP of the scrub (clip bottom 100% → 0).
      tl.fromTo(proxy, { q: 0 }, { q: 1, duration: SWEEP, ease: 'none' }, 0)

      // 2. Rows print when the sweep reaches them; dotted leaders extend.
      rows.forEach((row, index) => {
        const start = at(row)
        const leader = leaders[index]
        tl.fromTo(
          row,
          { opacity: 0, y: 7 },
          { opacity: 1, y: 0, duration: ROW_DUR, ease: 'power2.out' },
          start,
        )
        if (leader) {
          tl.fromTo(
            leader,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: LEADER_DUR,
              ease: 'power2.out',
              transformOrigin: '0% 50%',
            },
            start + 0.004,
          )
        }
      })

      // 3. Stamp/perforation, note, barcode (barcode keeps its .55 final tone).
      const tailAt = (el: HTMLElement) => at(el)
      if (footEl) {
        tl.fromTo(
          footEl,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: TAIL_DUR, ease: 'power2.out' },
          tailAt(footEl),
        )
      }
      if (noteEl) {
        tl.fromTo(
          noteEl,
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: TAIL_DUR, ease: 'power2.out' },
          tailAt(noteEl),
        )
      }
      if (barcodeEl) {
        tl.fromTo(
          barcodeEl,
          { opacity: 0, y: 6 },
          { opacity: 0.55, y: 0, duration: TAIL_DUR, ease: 'power2.out' },
          tailAt(barcodeEl),
        )
      }

      // Hold the finished print for the last slice of the scrub.
      tl.to(proxy, { q: 1, duration: 1 - SWEEP }, SWEEP)

      return tl
    }

    const attachTriggers = (tl: Timeline) => {
      disposeTriggers?.()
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
      disposeTriggers = () => mm.revert()
    }

    attachTriggers(createTimeline())
    ScrollTrigger.refresh()

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (cancelled || !section.isConnected) return
        attachTriggers(createTimeline())
        ScrollTrigger.refresh()
      })
    }

    return () => {
      cancelled = true
      disposeTriggers?.()
      fiche.classList.remove('fiche--print')
      fiche.style.removeProperty('--fiche-q')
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
            <span className="fiche__corner fiche__corner--tl" aria-hidden="true" />
            <span className="fiche__corner fiche__corner--tr" aria-hidden="true" />
            <span className="fiche__corner fiche__corner--bl" aria-hidden="true" />
            <span className="fiche__corner fiche__corner--br" aria-hidden="true" />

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

        <ChapterFoot chapter="contact" credit legal />
      </div>
    </section>
  )
}
