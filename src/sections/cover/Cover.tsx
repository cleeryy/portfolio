import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useLang } from '../../lib/i18n'
import { scrollToAnchor } from '../../lib/anchors'
import { MOTION, prefersReducedMotion } from '../../lib/reveal'
import { site } from '../../content/site'
import SplitText from '../../ui/SplitText'
import Ghost from '../../ui/Ghost'
import RolloverLink from '../../ui/Rollover'
import { ui } from '../../ui/copy'
import StatusStamp from '../../chrome/StatusStamp'
import Cartouche from './Cartouche'
import './cover.css'

/* ============================================================================
   Cover — chapter 01, situate and state availability
   ----------------------------------------------------------------------------
   Kicker + crimson point, availability stamp (rotated −1.5°, `disponible` in
   crimson), H1 with its static overprint, claim, one text action (the CV plate
   renders only when a CV link exists), and the measured cartouche at the foot.

   One intro timeline on mount: H1 out of its mask (900 ms), claim +80 ms,
   cartouche cells +240 ms (80 ms apart), stamp 280 ms at +600 ms. Transform
   and opacity only; reduced motion creates nothing and prints the final state.
   ========================================================================== */

export default function Cover() {
  const { pick } = useLang()
  const rootRef = useRef<HTMLElement | null>(null)

  const cvLink = site.profile.links.find((link) => link.id === 'cv' && link.href !== null)
  const stampWord = pick(ui.available)
  const stampText = `${stampWord} — ${pick(ui.alternance)} ${pick(site.profile.availability.start)}`

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const ctx = gsap.context(() => {
      const ghost = root.querySelector<HTMLElement>('.cover__name')
      const ink = root.querySelector<HTMLElement>('[data-ghost-ink]')
      const claimUnits = gsap.utils.toArray<HTMLElement>('.cover__claim [data-split-unit]', root)
      const actions = root.querySelector<HTMLElement>('.cover__actions')
      const stamp = root.querySelector<HTMLElement>('.cover__stamp')
      const rhythm = root.querySelector<HTMLElement>('.cover__rhythm')
      const cells = gsap.utils.toArray<HTMLElement>('[data-cartouche-cell]', root)

      const tl = gsap.timeline({ defaults: { ease: MOTION.ease } })

      if (ink && ghost) {
        tl.fromTo(
          ink,
          { yPercent: MOTION.travel },
          {
            yPercent: 0,
            duration: MOTION.duration,
            ease: MOTION.ease,
            onComplete: () => {
              ghost.dataset.ghost = 'ready'
            },
          },
          0,
        )
      }

      if (claimUnits.length > 0) {
        tl.fromTo(
          claimUnits,
          { yPercent: MOTION.travel },
          { yPercent: 0, duration: MOTION.duration, stagger: MOTION.stagger },
          0.08,
        )
      }

      if (actions) {
        tl.fromTo(actions, { opacity: 0 }, { opacity: 1, duration: MOTION.instrumentDuration }, 0.3)
      }

      if (cells.length > 0) {
        tl.fromTo(
          cells,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: MOTION.instrumentDuration, stagger: 0.08 },
          0.24,
        )
      }

      if (stamp) {
        tl.fromTo(stamp, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: MOTION.instrumentDuration }, 0.6)
      }

      if (rhythm) {
        tl.fromTo(rhythm, { opacity: 0 }, { opacity: 1, duration: MOTION.instrumentDuration }, 0.66)
      }
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <section className="cover" id="cover" aria-labelledby="cover-title" ref={rootRef}>
      <div className="cover__inner">
        <div className="cover__head">
          <div className="cover__top">
            <p className="cover__kicker">
              <span className="cover__kicker-mark" aria-hidden="true" />
              {pick(ui.kicker)}
            </p>

            <div className="cover__avail">
              <span className="cover__stamp">
                <StatusStamp text={stampText} accent={stampWord} />
              </span>
              <p className="cover__rhythm label">{pick(site.profile.availability.rhythm)}</p>
            </div>
          </div>

          <Ghost className="cover__name" id="cover-title" text={site.profile.name} mask />

          <SplitText as="h2" className="cover__claim" text={pick(site.profile.claim)} />

          <div className="cover__actions">
            <RolloverLink
              className="cover__see"
              href="#network"
              text={`${pick(ui.seeNetwork)} →`}
              onClick={(event) => {
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
                event.preventDefault()
                scrollToAnchor('network')
              }}
            />

            {cvLink?.href ? (
              <a
                className="plate-btn cover__cv"
                href={cvLink.href}
                target="_blank"
                rel="noreferrer"
                download
              >
                {`${pick(ui.cvPdf)} ↓`}
              </a>
            ) : null}
          </div>
        </div>

        <Cartouche />
      </div>
    </section>
  )
}
