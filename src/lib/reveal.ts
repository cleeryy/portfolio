import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { effectiveReduced } from './motion'

gsap.registerPlugin(ScrollTrigger)

/* ============================================================================
   reveal.ts — v12 motion system (Monument language, short and final-state)
   ----------------------------------------------------------------------------
   One reveal per chapter:
   - the chapter wrapper is uncovered by a broken-line clip-path rising from
     the bottom (0.95s);
   - the title words leave their line masks (0.9s, 50ms stagger);
   - the serif lead slides 22px in; blocks rise 18px; instruments fade;
   - the receipt is printed out of a clip when it reaches its own line.
   No long pins, no scrub marathons. Reduced motion creates nothing and prints
   final states; text already in view at mount is never hidden.
   ========================================================================== */

const noop = () => {}

function cubicBezier(x1: number, y1: number, x2: number, y2: number): (p: number) => number {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by

  const curve = (t: number, a: number, b: number, c: number) => ((a * t + b) * t + c) * t
  const slope = (t: number, a: number, b: number, c: number) => (3 * a * t + 2 * b) * t + c

  return (p: number) => {
    if (p <= 0) return 0
    if (p >= 1) return 1
    let t = p
    for (let i = 0; i < 6; i += 1) {
      const error = curve(t, ax, bx, cx) - p
      if (Math.abs(error) < 1e-4) return curve(t, ay, by, cy)
      const d = slope(t, ax, bx, cx)
      if (Math.abs(d) < 1e-6) break
      t -= error / d
      if (t < 0) t = 0
      else if (t > 1) t = 1
    }
    return curve(t, ay, by, cy)
  }
}

export const MOTION = {
  duration: 0.9,
  ease: cubicBezier(0.16, 1, 0.3, 1),
  stagger: 0.05,
  travel: 112,
  clipDuration: 0.95,
  clipStart: 'top 82%',
  printDuration: 0.65,
  clipClosed: 'polygon(0% 100%, 28% 100%, 54% 100%, 78% 100%, 100% 100%, 100% 100%, 0% 100%)',
  clipOpen: 'polygon(0% 0%, 28% 0%, 54% 0%, 78% 0%, 100% 0%, 100% 100%, 0% 100%)',
} as const

export function prefersReducedMotion(): boolean {
  return effectiveReduced()
}

function startsBelowFold(el: Element, ratio = 0.92): boolean {
  return el.getBoundingClientRect().top > window.innerHeight * ratio
}

export function initChapterReveal(root: HTMLElement): () => void {
  if (prefersReducedMotion()) return noop

  const wrapper = root.querySelector<HTMLElement>('.chapter__reveal')
  const title = root.querySelector<HTMLElement>('.chapter__title')
  const words = title ? gsap.utils.toArray<HTMLElement>('[data-split-unit]', title) : []
  const lead = root.querySelector<HTMLElement>('.chapter__lead')
  const blocks = gsap.utils.toArray<HTMLElement>('[data-reveal-block]', root)
  const instruments = gsap.utils.toArray<HTMLElement>('[data-reveal-instrument]', root)
  const prints = gsap.utils.toArray<HTMLElement>('[data-reveal-print]', root)

  const below = startsBelowFold(root, 0.9)
  const ctx = gsap.context(() => {
    if (below) {
      const tl = gsap.timeline({ paused: true, defaults: { ease: MOTION.ease } })

      if (wrapper) {
        tl.fromTo(
          wrapper,
          { clipPath: MOTION.clipClosed },
          {
            clipPath: MOTION.clipOpen,
            duration: MOTION.clipDuration,
            ease: MOTION.ease,
            onComplete: () => {
              gsap.set(wrapper, { clearProps: 'clipPath' })
            },
          },
          0,
        )
      }

      if (words.length > 0) {
        tl.fromTo(
          words,
          { yPercent: MOTION.travel },
          { yPercent: 0, duration: MOTION.duration, stagger: MOTION.stagger },
          0.08,
        )
      }

      if (lead) {
        tl.fromTo(
          lead,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65 },
          0.12,
        )
      }

      blocks.forEach((block, index) => {
        tl.fromTo(
          block,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55 },
          0.14 + index * 0.05,
        )
      })

      instruments.forEach((instrument, index) => {
        tl.fromTo(
          instrument,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.6 },
          0.18 + index * 0.06,
        )
      })

      tl.progress(0)
      ScrollTrigger.create({
        trigger: root,
        start: MOTION.clipStart,
        once: true,
        animation: tl,
      })
    }

    /* The receipt prints when it arrives, not with the chapter head. */
    for (const slip of prints) {
      if (!startsBelowFold(slip, 0.9)) continue
      const printTween = gsap.fromTo(
        slip,
        { clipPath: 'inset(0 0 100% 0)', y: 16 },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          duration: MOTION.printDuration,
          ease: MOTION.ease,
          paused: true,
        },
      )
      ScrollTrigger.create({ trigger: slip, start: 'top 88%', once: true, animation: printTween })
    }
  }, root)

  return () => ctx.revert()
}

/** One-time motion setup: refresh ScrollTrigger once webfonts land. */
export function initMotionSystem(): () => void {
  let disposed = false

  const refresh = () => {
    if (!disposed) ScrollTrigger.refresh()
  }

  let pending: gsap.core.Tween | null = null
  document.fonts.ready.then(() => {
    if (disposed) return
    pending = gsap.delayedCall(0.08, refresh)
  })

  const onLoad = () => refresh()
  if (document.readyState === 'complete') onLoad()
  else window.addEventListener('load', onLoad, { once: true })

  const settles = [300, 1000].map((ms) => gsap.delayedCall(ms / 1000, refresh))

  return () => {
    disposed = true
    pending?.kill()
    settles.forEach((call) => call.kill())
    window.removeEventListener('load', onLoad)
  }
}
