import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/motion'
import { site } from '../../content/site'
import type { StatementWord } from '../../content/site'
import { chapterRef } from '../../lib/chapters'
import { ui } from '../../ui/copy'
import Reveal from '../../ui/Reveal'
import ChapterFoot from '../../chrome/ChapterFoot'
import Sticker from '../../ui/Stickers'
import type { StickerKind } from '../../ui/Stickers'
import './statement.css'

gsap.registerPlugin(ScrollTrigger)

/* ============================================================================
   Statement — chapter 02, the manifesto (v16 scrub test)
   ----------------------------------------------------------------------------
   A taller chapter: 260vh desktop (220vh tablet, 200vh mobile) with a sticky
   100svh block centred. One ScrollTrigger scrub over the section drives a
   paused GSAP timeline — word thresholds from first to last, reversible, and
   the reader scrolling back up sees them fold away again.

   Entrances are spread rather than uniform: normal words rise out of their
   clip mask; strong words pop from .8 with an overshoot; tone words keep their
   chip + serif italic and land with a small rotate/scale pop; six chosen
   tokens (2, 53, 8, casser, TryHackMe, CTF) add a slide or a flip. Eight
   homemade SVG stickers sit inline between tokens, each on its own threshold.

   Only transform / opacity are animated, and all elements are queried once at
   mount. The tilt of each sticker is baked into its SVG group, so the final
   state (and reduced motion) has no CSS transform on the sticker host.

   Reduced motion: no ScrollTrigger, no tall runway; the CSS puts the section
   back in normal flow with every word and sticker in its final state.

   Mobile: the sticky block is designed to fit 390×844; if the content is
   taller than the viewport, `checkFit()` adds `statement--flow`, which drops
   the sticky and lets the section scroll naturally (same scrub, same map).

   v24: the mechanic is reusable — props accept another word list, title,
   sticker plan and extra-entrance map (the /v2 preview passes `statementV2`);
   with no props the Home chapter renders exactly as before.
   ========================================================================== */

const WORDS = site.statement.words

export type StickerPlanEntry = {
  kind: StickerKind
  /** Inserted after this token index (FR/EN aligned). */
  after: number
}

/** Eight stickers, in reading order, chosen to sit inside the sentence rhythm. */
const STICKER_PLAN: StickerPlanEntry[] = [
  { kind: 'server', after: 0 }, // 2 [server] serveurs…
  { kind: 'terminal', after: 17 }, // mon code, [>_] mon mail.
  { kind: 'shield', after: 22 }, // un [shield] pare-feu,
  { kind: 'lock', after: 24 }, // une [lock] porte SSH,
  { kind: 'eye', after: 34 }, // un [eye] SIEM,
  { kind: 'disk', after: 41 }, // chaque nuit, [disk] je le…
  { kind: 'bug', after: 52 }, // à casser [bug] —
  { kind: 'bolt', after: 54 }, // TryHackMe, [bolt] CTF,
]

export type WordFx = 'slide-left' | 'slide-right' | 'flip'

/** Deterministic extra entrance per token index (FR/EN token grid aligned). */
const WORD_FX: Record<number, WordFx> = {
  0: 'slide-left', // 2
  6: 'flip', // 53
  20: 'slide-right', // 8
  52: 'slide-right', // casser / break
  54: 'slide-left', // TryHackMe,
  55: 'flip', // CTF,
}

export type StatementProps = {
  words?: StatementWord[]
  title?: Bi
  stickerPlan?: StickerPlanEntry[]
  wordFx?: Record<number, WordFx>
}

const MOBILE_QUERY = '(max-width: 767px)'
/** Must match the mobile sticky paddings in statement.css. */
const MOBILE_TOP = 138
const MOBILE_BOTTOM = 62

const WORD_DUR = 0.036
const STICKER_DUR = 0.055

export default function Statement({
  words = WORDS,
  title: titlePair = site.statement.title,
  stickerPlan = STICKER_PLAN,
  wordFx = WORD_FX,
}: StatementProps = {}) {
  const { pick, lang } = useLang()
  const reduced = useReducedMotion()
  const title = pick(titlePair)
  const sectionRef = useRef<HTMLElement | null>(null)
  const innerRef = useRef<HTMLDivElement | null>(null)
  const [flow, setFlow] = useState(false)
  const stickerAfter = new Map<number, StickerKind>(
    stickerPlan.map((entry) => [entry.after, entry.kind]),
  )

  useLayoutEffect(() => {
    const section = sectionRef.current
    const inner = innerRef.current
    if (!section || !inner) return

    const wordEls = Array.from(section.querySelectorAll<HTMLElement>('.statement__word-in'))
    const stickerEls = Array.from(section.querySelectorAll<HTMLElement>('[data-sticker]'))
    const all = [...wordEls, ...stickerEls]

    if (reduced) {
      gsap.set(all, { clearProps: 'all' })
      return
    }

    const mobile = window.matchMedia(MOBILE_QUERY)
    let flowNow = false
    const checkFit = () => {
      if (!mobile.matches) {
        if (flowNow) {
          flowNow = false
          setFlow(false)
        }
        return
      }
      const available = window.innerHeight - MOBILE_TOP - MOBILE_BOTTOM
      const needed = inner.offsetHeight
      const next = needed > available + 1
      if (next !== flowNow) {
        flowNow = next
        setFlow(next)
      }
    }

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    const count = wordEls.length
    const step = count > 1 ? (1 - WORD_DUR - 0.02) / (count - 1) : 0

    wordEls.forEach((el, index) => {
      const word = words[index]
      if (!word) return
      const fx = wordFx[index]
      const x = fx === 'slide-left' ? -22 : fx === 'slide-right' ? 22 : 0
      const pos = index * step

      if (word.tone) {
        tl.fromTo(
          el,
          {
            opacity: 0,
            yPercent: 38,
            scale: 0.72,
            rotation: index % 2 === 0 ? -7 : 7,
            x,
          },
          {
            opacity: 1,
            yPercent: 0,
            scale: 1,
            rotation: 0,
            x: 0,
            duration: WORD_DUR,
            ease: 'back.out(2.1)',
          },
          pos,
        )
      } else if (word.strong) {
        tl.fromTo(
          el,
          { opacity: 0, yPercent: 38, scale: 0.8, x },
          {
            opacity: 1,
            yPercent: 0,
            scale: 1,
            x: 0,
            duration: WORD_DUR,
            ease: 'back.out(1.8)',
          },
          pos,
        )
      } else if (fx === 'flip') {
        tl.fromTo(
          el,
          {
            opacity: 0,
            yPercent: 34,
            rotationY: 78,
            transformPerspective: 620,
          },
          {
            opacity: 1,
            yPercent: 0,
            rotationY: 0,
            transformPerspective: 620,
            duration: WORD_DUR,
            ease: 'power2.out',
          },
          pos,
        )
      } else {
        tl.fromTo(
          el,
          { opacity: 0, yPercent: 62, x },
          {
            opacity: 1,
            yPercent: 0,
            x: 0,
            duration: WORD_DUR,
            ease: 'power3.out',
          },
          pos,
        )
      }
    })

    stickerPlan.forEach((entry, index) => {
      const el = stickerEls[index]
      if (!el) return
      const pos = Math.min(0.96, (entry.after + 0.55) * step)
      tl.fromTo(
        el,
        { opacity: 0, scale: 0.4, yPercent: 16 },
        {
          opacity: 1,
          scale: 1,
          yPercent: 0,
          duration: STICKER_DUR,
          ease: 'back.out(2.6)',
        },
        pos,
      )
    })

    const trigger = ScrollTrigger.create({
      trigger: section,
      // Begin as the section settles under the header (10% of the viewport
      // before the sticky pin) so an anchor landing already shows the first
      // words; end when the section bottom reaches the viewport bottom.
      start: 'top top+=10%',
      end: 'bottom bottom',
      scrub: 0.4,
      animation: tl,
      invalidateOnRefresh: true,
    })

    checkFit()
    window.addEventListener('resize', checkFit)

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!section.isConnected) return
        checkFit()
        ScrollTrigger.refresh()
      })
    }

    return () => {
      window.removeEventListener('resize', checkFit)
      trigger.kill()
      tl.kill()
      gsap.set(all, { clearProps: 'all' })
    }
  }, [lang, reduced, words, stickerPlan, wordFx])

  // A layout change (flow fallback) moves the end of the trigger.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [flow])

  return (
    <section
      className={`chapter statement${flow ? ' statement--flow' : ''}`}
      id="statement"
      aria-labelledby="statement-title"
      ref={sectionRef}
    >
      <div className="statement__sticky">
        <div className="statement__inner" ref={innerRef}>
          <div className="statement__head">
            <Reveal as="div" block delay={0.02} className="statement__kicker">
              <span className="statement__ref serif" aria-hidden="true">
                {chapterRef('statement')}
              </span>
              <h2 id="statement-title" className="statement__title" aria-label={title}>
                <span aria-hidden="true">(</span>
                {title}
                <span aria-hidden="true">)</span>
              </h2>
            </Reveal>
            <Reveal as="div" block delay={0.08} className="statement__intro-label">
              <p className="label">{pick(ui.statementLead)}</p>
            </Reveal>
          </div>

          <p className="statement__text">
            {words.map((word, index) => {
              const classes = [
                'statement__word',
                word.strong ? 'statement__word--strong' : '',
                word.tone ? `statement__word--tone-${word.tone}` : '',
              ]
                .filter(Boolean)
                .join(' ')
              const sticker = stickerAfter.get(index)
              return (
                <Fragment key={index}>
                  <span
                    className={classes}
                    {...(word.strong && !word.tone ? { 'data-color-scramble': '' } : {})}
                  >
                    <span className="statement__word-in">{pick(word.text)}</span>
                  </span>
                  {sticker ? (
                    <>
                      {' '}
                      <Sticker kind={sticker} />
                    </>
                  ) : null}
                  {index < words.length - 1 ? ' ' : null}
                </Fragment>
              )
            })}
          </p>
        </div>

        <ChapterFoot chapter="statement" />
      </div>
    </section>
  )
}
