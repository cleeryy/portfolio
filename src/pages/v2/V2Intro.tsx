import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { gsap } from 'gsap'
import { useLang } from '../../lib/i18n'
import { effectiveReduced } from '../../lib/motion'
import { getLenis } from '../../lib/scroll'
import { FLASH, FLASH_ORDER } from '../../lib/palette'
import { intro } from '../../content/v2'

/* ============================================================================
   V2Intro — "CLÉRY" name plate, then the 8-pixel assembly (v24, /v2 only)
   ----------------------------------------------------------------------------
   Fineacts-like opening in the site DA: paper ground, the five letters of
   `intro.name` in huge Instrument Sans 500 rise one by one from below with a
   deterministic tilt (−9°…+10°) that settles to 0 with a tiny overshoot
   (60 ms stagger). At ~0.7 s the name lifts away while the eight palette
   pixels of the Home loader assemble at centre; at 0.98 s the sheet is born
   through the same clip-path polygon, and the page is left unclipped at the
   end. Total ≤ 1.44 s (failsafe 1.49 s).

   Reduced motion (system or stored override): nothing is shown, the shell is
   never clipped, and `is-ready` is applied so the page is in its final state.
   Home keeps its own SiteLoader untouched.
   ========================================================================== */

const LAND_MS = 960
const DONE_MS = 1400
const FAILSAFE_MS = 1460

/** Deterministic initial tilt per letter (index 0 = C … 4 = Y). */
const LETTER_TILT = [-9, 7, -6, 10, -8]

const PIXELS = Array.from({ length: 8 }, (_, index) => ({
  color: FLASH[FLASH_ORDER[index % FLASH_ORDER.length]],
  col: index % 4,
  row: Math.floor(index / 4),
}))

export default function V2Intro() {
  const { pick } = useLang()
  const [phase, setPhase] = useState<'run' | 'land' | 'done'>(() =>
    effectiveReduced() ? 'done' : 'run',
  )
  const finishedRef = useRef(false)

  useEffect(() => {
    const html = document.documentElement
    if (effectiveReduced()) {
      html.classList.add('is-ready')
      html.classList.remove('is-loading')
      return
    }

    const shell = document.querySelector<HTMLElement>('.shell')
    const lenis = getLenis()
    const timers: number[] = []

    html.classList.add('is-loading')
    html.classList.add('is-ready')
    lenis?.stop()
    if (shell) shell.style.clipPath = 'polygon(45% 45%, 55% 45%, 55% 55%, 45% 55%)'

    const finish = () => {
      if (finishedRef.current) return
      finishedRef.current = true
      timers.forEach((timer) => window.clearTimeout(timer))
      html.classList.remove('is-loading')
      html.classList.add('is-ready')
      if (shell) {
        gsap.killTweensOf(shell)
        shell.style.clipPath = ''
      }
      lenis?.start()
      setPhase('done')
    }

    timers.push(
      window.setTimeout(() => {
        setPhase((current) => (current === 'done' ? current : 'land'))
        if (shell) {
          gsap.to(shell, {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            duration: 0.4,
            ease: 'power4.out',
            onComplete: () => {
              if (shell) shell.style.clipPath = ''
            },
          })
        }
      }, LAND_MS),
    )
    timers.push(window.setTimeout(finish, DONE_MS))
    timers.push(window.setTimeout(finish, FAILSAFE_MS))

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
      html.classList.remove('is-loading')
      html.classList.add('is-ready')
      if (shell) {
        gsap.killTweensOf(shell)
        shell.style.clipPath = ''
      }
      lenis?.start()
    }
  }, [])

  if (phase === 'done' || effectiveReduced()) return null

  const name = pick(intro.name)
  const letters = Array.from(name)

  return (
    <div className={`v2-intro v2-intro--${phase}`} aria-hidden="true">
      <div className="v2-intro__bg" />
      <div className="v2-intro__stage">
        <p className="v2-intro__name" aria-label={name}>
          <span className="v2-intro__word" aria-hidden="true">
            {letters.map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className="v2-intro__slot"
                style={{ '--i': index } as CSSProperties}
              >
                <span
                  className="v2-intro__glyph"
                  style={
                    {
                      '--rot': `${LETTER_TILT[index % LETTER_TILT.length]}deg`,
                    } as CSSProperties
                  }
                >
                  {letter}
                </span>
              </span>
            ))}
          </span>
        </p>
      </div>
      <p className="v2-intro__label label">{pick(intro.label)}</p>
      <div className="loader__pixels v2-intro__pixels" aria-hidden="true">
        {PIXELS.map((pixel, index) => (
          <span
            key={index}
            className="loader__pixel"
            style={
              {
                '--i': index,
                '--col': pixel.col,
                '--row': pixel.row,
                background: pixel.color,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </div>
  )
}
