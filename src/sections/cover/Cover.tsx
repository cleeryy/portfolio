import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useLang } from '../../lib/i18n'
import { anchorClick } from '../../lib/anchors'
import { MOTION, prefersReducedMotion } from '../../lib/reveal'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import Arrow from '../../ui/Arrow'
import Motif from '../../ui/Motif'
import StatusStamp from '../../chrome/StatusStamp'
import Cartouche from './Cartouche'
import './cover.css'

/* ============================================================================
   Cover — chapter 01, the claim in three clipped colour layers
   ----------------------------------------------------------------------------
   Pure graphic composition: maroon ground, black patterned diagonal band,
   orange patterned wedge. One accessible H1 (in the maroon zone) and two
   aria-hidden copies clipped by the same diagonals: orange/maroon,
   cream/pattern, black/orange. Short sticky pin (128svh desktop), no video.
   ========================================================================== */

function ClaimLines({ text, heading = false }: { text: string; heading?: boolean }) {
  const sentences = text.match(/[^.!?]+[.!?]+/g)?.map((part) => part.trim()) ?? [text]
  const lines = sentences.flatMap((sentence, index) => {
    const line = (
      <span className="claim__line" key={index}>
        <span className="claim__mask">
          <span className="claim__inner" data-claim-line="">
            {sentence}
          </span>
        </span>
      </span>
    )
    return index < sentences.length - 1 ? [line, ' '] : [line]
  })

  if (heading) {
    return (
      <h1 className="cover__claim" id="cover-title">
        {lines}
      </h1>
    )
  }

  return (
    <div className="cover__claim" aria-hidden="true">
      {lines}
    </div>
  )
}

export default function Cover() {
  const { pick } = useLang()
  const rootRef = useRef<HTMLElement | null>(null)
  const claim = pick(site.profile.claim)
  const cvLink = site.profile.links.find((link) => link.id === 'cv' && link.href !== null)
  const stampWord = pick(ui.available)
  const stampText = `${stampWord} — ${pick(ui.alternance)} ${pick(site.profile.availability.start)}`

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const lines = gsap.utils.toArray<HTMLElement>('[data-claim-line]', root)
      const top = gsap.utils.toArray<HTMLElement>('[data-cover-top]', root)
      const cells = gsap.utils.toArray<HTMLElement>('[data-cover-read]', root)
      const actions = root.querySelector<HTMLElement>('.cover__actions')

      const tl = gsap.timeline({ defaults: { ease: MOTION.ease } })

      if (lines.length > 0) {
        tl.fromTo(
          lines,
          { yPercent: 112 },
          { yPercent: 0, duration: 0.95, stagger: 0.07 },
          0,
        )
      }

      if (top.length > 0) {
        tl.fromTo(
          top,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.6, stagger: 0.07 },
          0.08,
        )
      }

      if (actions) {
        tl.fromTo(actions, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5 }, 0.34)
      }

      if (cells.length > 0) {
        tl.fromTo(
          cells,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.05 },
          0.28,
        )
      }
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section className="cover" id="cover" aria-labelledby="cover-title" ref={rootRef}>
      <div className="cover__sticky">
        <div className="cover__top">
          <div className="cover__id" data-cover-top="">
            <p className="cover__kicker label">
              <span className="cover__kicker-mark" aria-hidden="true" />
              {pick(ui.kicker)}
            </p>
            <h2 className="cover__name">{site.profile.name}</h2>
          </div>

          <div className="cover__avail" data-cover-top="">
            <StatusStamp text={stampText} accent={stampWord} />
            <p className="cover__rhythm label">{pick(site.profile.availability.rhythm)}</p>
          </div>
        </div>

        <div className="cover__center">
          <div className="cover__bg" aria-hidden="true">
            <Motif className="cover__motif cover__motif--base" />
            <span className="cover__band">
              <Motif className="cover__motif" />
            </span>
            <span className="cover__wedge">
              <Motif className="cover__motif" />
            </span>
          </div>

          <div className="cover__zone cover__zone--a">
            <ClaimLines text={claim} heading />
          </div>
          <div className="cover__zone cover__zone--b">
            <ClaimLines text={claim} />
          </div>
          <div className="cover__zone cover__zone--c">
            <ClaimLines text={claim} />
          </div>

          <div className="cover__actions">
            <a className="rect-btn cover__see" href="#network" onClick={anchorClick('network')}>
              <span>{pick(ui.seeNetwork)}</span>
              <Arrow />
            </a>
            {cvLink?.href ? (
              <a
                className="rect-btn rect-btn--cream cover__cv"
                href={cvLink.href}
                target="_blank"
                rel="noreferrer"
                download
              >
                <span>{pick(ui.cvPdf)}</span>
                <Arrow />
              </a>
            ) : null}
          </div>
        </div>

        <Cartouche />
      </div>
    </section>
  )
}
