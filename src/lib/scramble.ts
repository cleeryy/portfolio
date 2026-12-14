import { FLASH, FLASH_ORDER } from './palette'
import { effectiveReduced } from './motion'

/* ============================================================================
   scramble.ts — symbol + colour bursts on titles, links and numbers
   ----------------------------------------------------------------------------
   Visual only: every scrambled span is aria-hidden and carries a real text
   twin elsewhere (aria-label / sr-only). Applied to `[data-scramble]`
   containers whose children are `.scramble__char` spans. Intro on marked
   containers; hover bursts use live character rects (no stale cache after
   reveal animations), within 120px (scaled by root), 220–640 ms, flicker
   every 55 ms. Disabled under reduced motion and on coarse pointers.
   ========================================================================== */

const SYMBOLS = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_*+-='
const PALETTE = FLASH_ORDER.map((name) => FLASH[name])
const FLICKER = 55
const RADIUS = 120
const BASE = 320
const RAND_SPREAD = 180
const STEP = 30

type Letter = {
  el: HTMLElement
  root: HTMLElement
  text: string
  active: boolean
  until: number
  next: number
}

let letters: Letter[] = []
let raf = 0
let running = false
let cleanups: (() => void)[] = []
let collectTimer = 0
let introTimers: number[] = []
let activeRoots: HTMLElement[] = []

function randomSymbol(): string {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]
}

function randomColor(): string {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)]
}

function paint(letter: Letter) {
  letter.el.textContent = randomSymbol()
  letter.el.style.color = randomColor()
}

function restore(letter: Letter) {
  letter.el.textContent = letter.text
  letter.el.style.color = ''
  letter.active = false
}

function rootScale(): number {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
}

function collect() {
  for (const letter of letters) if (letter.active) restore(letter)
  letters = []
  activeRoots = Array.from(document.querySelectorAll<HTMLElement>('[data-scramble]'))
  for (const root of activeRoots) {
    const chars = Array.from(root.querySelectorAll<HTMLElement>('.scramble__char'))
    for (const el of chars) {
      const text = el.dataset.original ?? el.textContent ?? ''
      el.dataset.original = text
      letters.push({
        el,
        root,
        text,
        active: false,
        until: 0,
        next: 0,
      })
    }
  }
}

function tick(now: number) {
  let active = false
  for (const letter of letters) {
    if (!letter.active) continue
    if (now >= letter.until) {
      restore(letter)
      continue
    }
    active = true
    if (now >= letter.next) {
      paint(letter)
      letter.next = now + FLICKER
    }
  }
  if (active) {
    raf = requestAnimationFrame(tick)
  } else {
    running = false
  }
}

function wake() {
  if (!running) {
    running = true
    raf = requestAnimationFrame(tick)
  }
}

function scheduleCollect(delay = 80) {
  window.clearTimeout(collectTimer)
  collectTimer = window.setTimeout(collect, delay)
}

function burstAt(x: number, y: number) {
  const radius = RADIUS * rootScale()
  const now = performance.now()
  let fired = false
  const rootRects = new Map<HTMLElement, DOMRect>()
  for (const root of activeRoots) {
    rootRects.set(root, root.getBoundingClientRect())
  }
  for (const letter of letters) {
    if (letter.active) continue
    const rootRect = rootRects.get(letter.root)
    if (!rootRect) continue
    if (
      x < rootRect.left - radius ||
      x > rootRect.right + radius ||
      y < rootRect.top - radius ||
      y > rootRect.bottom + radius
    ) {
      continue
    }
    const rect = letter.el.getBoundingClientRect()
    if (rect.width === 0 && rect.height === 0) continue
    const dist = Math.hypot(rect.left + rect.width / 2 - x, rect.top + rect.height / 2 - y)
    if (dist >= radius) continue
    letter.active = true
    letter.until = now + 220 + (1 - dist / radius) * 420
    letter.next = now
    paint(letter)
    fired = true
  }
  if (fired) wake()
}

function startIntro() {
  if (effectiveReduced()) return
  const introRoots = activeRoots.filter((root) => root.hasAttribute('data-scramble-intro'))
  if (introRoots.length === 0) return
  const timer = window.setTimeout(() => {
    const now = performance.now()
    for (const root of introRoots) {
      const chars = letters.filter((letter) => root.contains(letter.el))
      chars.forEach((letter, index) => {
        letter.active = true
        letter.until = now + index * STEP + BASE + Math.random() * RAND_SPREAD
        letter.next = now + index * STEP
      })
    }
    wake()
  }, 650)
  introTimers.push(timer)
}

export function initScramble(): () => void {
  if (typeof window === 'undefined' || effectiveReduced()) return () => {}
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {}

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    burstAt(event.clientX, event.clientY)
  }
  const onResize = () => scheduleCollect(140)
  const onScroll = () => scheduleCollect(160)

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('resize', onResize)
  window.addEventListener('scroll', onScroll, { passive: true })

  const observer = new MutationObserver(() => {
    scheduleCollect(120)
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })

  const initial = window.setTimeout(() => {
    collect()
    startIntro()
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => scheduleCollect(120))
    }
  }, 120)
  scheduleCollect(420)

  cleanups = [
    () => window.removeEventListener('pointermove', onMove),
    () => window.removeEventListener('resize', onResize),
    () => window.removeEventListener('scroll', onScroll),
    () => observer.disconnect(),
    () => window.clearTimeout(initial),
    () => window.clearTimeout(collectTimer),
    () => cancelAnimationFrame(raf),
    () => introTimers.forEach((timer) => window.clearTimeout(timer)),
    () => letters.forEach((letter) => restore(letter)),
  ]

  return () => {
    for (const cleanup of cleanups) cleanup()
    cleanups = []
    letters = []
    activeRoots = []
    introTimers = []
    running = false
  }
}
