import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { gsap } from 'gsap'
import { useLang } from '../lib/i18n'
import { effectiveReduced } from '../lib/motion'
import { getLenis } from '../lib/scroll'
import { FLASH, FLASH_ORDER } from '../lib/palette'
import { ui } from '../ui/copy'
import './loader.css'

/* ============================================================================
   SiteLoader — 8-pixel assembly, label swap, page birth by clip-path polygon
   ----------------------------------------------------------------------------
   Total ≤ 1.4s (intended ~1.08s, failsafe 1400ms). Skipped entirely under
   reduced motion. The loader is paper + 8 palette pixels + a rolling label;
   the shell clip-path opens from a %-square polygon to the full viewport.
   ========================================================================== */

const PIXELS = Array.from({ length: 8 }, (_, index) => ({
  color: FLASH[FLASH_ORDER[index % FLASH_ORDER.length]],
  col: index % 4,
  row: Math.floor(index / 4),
}))

const FAILSAFE_MS = 1400
const LAND_MS = 300
const DONE_MS = 760

export default function SiteLoader() {
  const { pick } = useLang()
  const [phase, setPhase] = useState<'run' | 'swap' | 'land' | 'done'>(() =>
    effectiveReduced() ? 'done' : 'run',
  )
  const finishedRef = useRef(false)

  useEffect(() => {
    const html = document.documentElement
    if (effectiveReduced()) {
      html.classList.add('is-ready')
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
        setPhase((current) => (current === 'run' ? 'swap' : current))
      }, 170),
    )

    timers.push(
      window.setTimeout(() => {
        setPhase((current) => (current === 'done' ? current : 'land'))
        if (shell) {
          gsap.to(shell, {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            duration: 0.55,
            ease: 'power4.out',
            onComplete: () => {
              shell.style.clipPath = ''
            },
          })
        }
      }, LAND_MS),
    )

    timers.push(window.setTimeout(finish, DONE_MS))
    timers.push(window.setTimeout(finish, FAILSAFE_MS))

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [])

  // If the phase ever reaches done without the timer path (reduced motion),
  // make sure the html flag is set for CSS reveals.
  useEffect(() => {
    if (phase === 'done') document.documentElement.classList.add('is-ready')
  }, [phase])

  if (phase === 'done' || effectiveReduced()) return null

  return (
    <div className={`loader loader--${phase}`} aria-hidden="true">
      <div className="loader__bg" />
      <div className="loader__pixels">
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
      <p className="loader__label">
        <span className="loader__lines">
          <span className="loader__line loader__line--out">{pick(ui.loading)}</span>
          <span className="loader__line loader__line--in">{pick(ui.welcome)}</span>
        </span>
        <span className="loader__square" />
      </p>
    </div>
  )
}
