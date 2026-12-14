import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { effectiveReduced } from './motion'

gsap.registerPlugin(ScrollTrigger)

/* ============================================================================
   reveal.ts — the dossier's motion system
   ----------------------------------------------------------------------------
   Three durations, two curves, no ambient loop:

   - 140 ms  hover, rule, colour        (CSS --t-fast)
   - 280 ms  state change               (CSS --t-state)
   - 900 ms  chapter entry              (MOTION.duration)

   Entry curve cubic-bezier(.16, 1, .3, 1), state curve cubic-bezier(.33, 1,
   .68, 1). What a chapter does on arrival, from ONE entry trigger:

   1. Its top rule draws from the left, the reference fades up 60 ms later.
   2. The H2 words rise out of their masks, 45 ms apart; once the last word
      has landed its width axis settles 110 → 104 in 600 ms — never during
      the mask.
   3. Whole blocks (`[data-reveal-block]`) rise 14 px in 600 ms; instruments
      (`[data-reveal-instrument]`) fade in 280 ms without translation.
   4. The receipt (`[data-reveal-print]`) is fed out of a clip in 620 ms when
      it reaches its own line (top 88%).

   There is no coordinate counter: the margin prints a static source line.
   Nothing is hidden by CSS. Initial states are written by GSAP at mount and
   only for content the reader has not reached yet; reduced motion returns
   final states and creates no trigger.
   ========================================================================== */

const noop = () => {}

/** `cubic-bezier(.16, 1, .3, 1)` solved once, for GSAP. */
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

const EASE = cubicBezier(0.16, 1, 0.3, 1)

export const MOTION = {
  duration: 0.9,
  ease: EASE,
  stagger: 0.045,
  travel: 124,
  blockRise: 14,
  blockDuration: 0.6,
  instrumentDuration: 0.28,
  tick: 0.42,
  enter: 'top 85%',
  leave: 'bottom top',
  width: {
    start: 110,
    rest: 100,
    settle: 0.6,
    step: 0.5,
  },
  entry: {
    rule: 0.9,
    ref: 0.42,
    refAt: 0.06,
    refRise: 8,
    titleAt: 0.12,
    print: 0.62,
  },
} as const

export function prefersReducedMotion(): boolean {
  return effectiveReduced()
}

/** True only for content the reader has not reached yet. */
export function startsBelowFold(el: Element, ratio = 0.92): boolean {
  return el.getBoundingClientRect().top > window.innerHeight * ratio
}

function attach(
  anim: gsap.core.Tween | gsap.core.Timeline,
  trigger: Element,
  start: string,
): gsap.core.Tween | gsap.core.Timeline {
  ScrollTrigger.create({
    trigger,
    start,
    end: MOTION.leave,
    animation: anim,
    toggleActions: 'play none none reverse',
    onRefresh: (self) => {
      if (!self.isActive) anim.progress(self.progress > 0 ? 1 : 0)
    },
  })
  return anim
}

/* --------------------------------------------------------------------------
   The width axis (H2 only)
   ------------------------------------------------------------------------ */

function restWidth(el: HTMLElement): number {
  const value = Number.parseFloat(getComputedStyle(el).fontStretch)
  return Number.isFinite(value) && value > 0 ? value : MOTION.width.rest
}

function writeWidth(el: HTMLElement, wdth: number): void {
  el.style.fontVariationSettings = `'wdth' ${wdth.toFixed(2)}`
}

function clearWidth(el: HTMLElement): void {
  el.style.removeProperty('font-variation-settings')
}

const quantise = (value: number, step: number) => Math.round(value / step) * step

/** The widest start that keeps the heading's box height, measured once. */
function widthStart(el: HTMLElement, rest: number): number {
  const start = MOTION.width.start
  if (start <= rest) return rest

  const holds = (value: number, base: number) => {
    writeWidth(el, value)
    return Math.abs(el.getBoundingClientRect().height - base) < 0.5
  }

  writeWidth(el, rest)
  const base = el.getBoundingClientRect().height
  if (holds(start, base)) {
    clearWidth(el)
    return start
  }

  let low = rest
  let high: number = start
  for (let i = 0; i < 4; i += 1) {
    const mid = (low + high) / 2
    if (holds(mid, base)) low = mid
    else high = mid
  }

  clearWidth(el)
  return Math.max(rest, Math.floor(low * 2) / 2)
}

type WidthSettle = {
  tween: gsap.core.Tween
  aim: (from: number) => void
}

function settleWidth(el: HTMLElement, from: number, rest: number): WidthSettle {
  const state = { from, p: 0 }
  let painted = Number.NaN

  const paint = () => {
    const value = quantise(state.from + (rest - state.from) * state.p, MOTION.width.step)
    if (value === painted) return
    painted = value
    writeWidth(el, value)
  }

  writeWidth(el, state.from)

  const tween = gsap.fromTo(
    state,
    { p: 0 },
    {
      p: 1,
      duration: MOTION.width.settle,
      ease: MOTION.ease,
      onUpdate: paint,
      onComplete: () => clearWidth(el),
    },
  )

  return {
    tween,
    aim: (value: number) => {
      state.from = value
      painted = Number.NaN
      if (state.p === 0) paint()
    },
  }
}

/* --------------------------------------------------------------------------
   Section rig — one entry trigger, the receipt, the provenance
   ------------------------------------------------------------------------ */

export type SectionRig = {
  dispose: () => void
}

export type SectionRigOptions = {
  enter?: string
}

export function initSectionRig(root: HTMLElement, options: SectionRigOptions = {}): SectionRig {
  const enter = options.enter ?? MOTION.enter

  if (prefersReducedMotion()) return { dispose: noop }

  const tick = root.querySelector<HTMLElement>('[data-rig-tick]')
  const ref = root.querySelector<HTMLElement>('[data-rig-ref]')
  const title = root.querySelector<HTMLElement>('.chapter__title')
  const words = title ? gsap.utils.toArray<HTMLElement>('[data-split-unit]', title) : []
  const blocks = gsap.utils.toArray<HTMLElement>('[data-reveal-block]', root)
  const instruments = gsap.utils.toArray<HTMLElement>('[data-reveal-instrument]', root)
  const prints = gsap.utils.toArray<HTMLElement>('[data-reveal-print]', root)

  const below = startsBelowFold(root)

  const ruled = Number.parseFloat(getComputedStyle(root).borderTopWidth) > 0
  const rule = document.createElement('span')
  rule.className = 'rig-rule'
  rule.setAttribute('aria-hidden', 'true')
  if (ruled) {
    root.prepend(rule)
    root.style.borderTopColor = 'transparent'
  }

  const erase = () => {
    rule.remove()
    if (ruled) root.style.removeProperty('border-top-color')
  }

  let alive = true

  const ctx = gsap.context(() => {
    if (below) {
      const entry = gsap.timeline({ paused: true })

      if (ruled) {
        entry.fromTo(
          rule,
          { scaleX: 0 },
          { scaleX: 1, duration: MOTION.entry.rule, ease: MOTION.ease },
          0,
        )
      }

      if (tick) {
        entry.fromTo(
          tick,
          { scaleX: 0 },
          { scaleX: 1, duration: MOTION.tick, ease: 'power2.inOut' },
          0,
        )
      }

      if (ref) {
        entry.fromTo(
          ref,
          { opacity: 0, y: MOTION.entry.refRise },
          { opacity: 1, y: 0, duration: MOTION.entry.ref, ease: MOTION.ease },
          MOTION.entry.refAt,
        )
      }

      if (title && words.length > 0) {
        entry.fromTo(
          words,
          { yPercent: MOTION.travel },
          {
            yPercent: 0,
            duration: MOTION.duration,
            ease: MOTION.ease,
            stagger: MOTION.stagger,
          },
          MOTION.entry.titleAt,
        )

        const rest = restWidth(title)
        const from = widthStart(title, rest)
        if (from > rest + 0.01) {
          const settle = settleWidth(title, from, rest)
          const maskEnd =
            MOTION.entry.titleAt +
            MOTION.duration +
            MOTION.stagger * Math.max(0, words.length - 1)
          entry.add(settle.tween, maskEnd)

          document.fonts?.ready.then(() => {
            if (!alive || entry.isActive() || settle.tween.progress() > 0) return
            settle.aim(widthStart(title, rest))
          })
        }
      }

      blocks.forEach((block, index) => {
        entry.fromTo(
          block,
          { y: MOTION.blockRise, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: MOTION.blockDuration,
            ease: MOTION.ease,
          },
          MOTION.entry.titleAt + index * 0.06,
        )
      })

      instruments.forEach((instrument, index) => {
        entry.fromTo(
          instrument,
          { opacity: 0 },
          {
            opacity: 1,
            duration: MOTION.instrumentDuration,
            ease: MOTION.ease,
          },
          0.24 + index * 0.06,
        )
      })

      entry.progress(0)
      attach(entry, root, enter)
    }

    /* The receipt arrives with the reader, not with the chapter head. */
    for (const slip of prints) {
      if (!below && !startsBelowFold(slip)) continue

      const printTween = gsap.fromTo(
        slip,
        { clipPath: 'inset(0 0 100% 0)', y: MOTION.blockRise },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          duration: MOTION.entry.print,
          ease: MOTION.ease,
          paused: true,
        },
      )

      attach(printTween, slip, 'top 88%')

      if (slip.getBoundingClientRect().top < window.innerHeight * 0.88) {
        printTween.progress(1)
      } else {
        printTween.progress(0)
      }
    }
  }, root)

  return {
    dispose: () => {
      alive = false
      ctx.revert()
      if (title) clearWidth(title)
      erase()
    },
  }
}

/* --------------------------------------------------------------------------
   Page-level housekeeping
   ------------------------------------------------------------------------ */

/** One-time motion setup: refresh ScrollTrigger when the webfonts land. */
export function initMotionSystem(): () => void {
  let disposed = false

  const refresh = () => {
    if (!disposed) ScrollTrigger.refresh()
  }

  let pending: gsap.core.Tween | null = null
  document.fonts.ready.then(() => {
    if (disposed) return
    pending = gsap.delayedCall(0.06, refresh)
  })

  const onLoad = () => refresh()
  if (document.readyState === 'complete') onLoad()
  else window.addEventListener('load', onLoad, { once: true })

  const settles = [250, 900, 1800].map((ms) => gsap.delayedCall(ms / 1000, refresh))

  return () => {
    disposed = true
    pending?.kill()
    settles.forEach((call) => call.kill())
    window.removeEventListener('load', onLoad)
  }
}
