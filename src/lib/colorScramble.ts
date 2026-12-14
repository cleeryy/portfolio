/* ============================================================================
   colorScramble.ts — CSS Custom Highlight API colour flicker on paragraphs
   ----------------------------------------------------------------------------
   Letters near the pointer (< 10rem) flicker through the six flash colours
   (hold 220 ms + 420 ms × proximity, flicker 80 ms) using ::highlight().
   Silent no-op when the API, a fine pointer, or motion is unavailable.
   ========================================================================== */

const NAMES = ['blue', 'red', 'yellow', 'pink', 'cyan', 'olive'] as const
const HOLD = 220
const HOLD_GAIN = 420
const FLICKER = 80
const RADIUS_REM = 10

type Letter = {
  range: Range
  cx: number
  cy: number
  color: number
  active: boolean
  until: number
  next: number
}

let letters: Letter[] = []
let highlights: Highlight[] = []
let raf = 0
let running = false
let px = 0
let py = 0
let collectTimer = 0
let cleanups: (() => void)[] = []

function rootScale(): number {
  return Number.parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
}

function clearHighlights() {
  for (const highlight of highlights) highlight.clear()
}

function paint(letter: Letter, color: number) {
  if (letter.color >= 0) highlights[letter.color]?.delete(letter.range)
  if (color >= 0) highlights[color]?.add(letter.range)
  letter.color = color
}

function collect() {
  clearHighlights()
  letters = []
  const roots = document.querySelectorAll<HTMLElement>('[data-color-scramble]')
  for (const root of roots) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    let node = walker.nextNode()
    while (node) {
      const text = node.textContent ?? ''
      const parent = node.parentElement
      if (parent && !parent.closest('.sr-only') && text.trim().length > 0) {
        const owner = node
        for (let i = 0; i < text.length; i += 1) {
          if (/\s/.test(text[i])) continue
          const range = document.createRange()
          range.setStart(owner, i)
          range.setEnd(owner, i + 1)
          const rect = range.getBoundingClientRect()
          if (rect.width === 0 || rect.height === 0) continue
          letters.push({
            range,
            cx: rect.left + rect.width / 2,
            cy: rect.top + rect.height / 2,
            color: -1,
            active: false,
            until: 0,
            next: 0,
          })
        }
      }
      node = walker.nextNode()
    }
  }
}

function scheduleCollect(delay = 120) {
  window.clearTimeout(collectTimer)
  collectTimer = window.setTimeout(collect, delay)
}

function tick(now: number) {
  let active = false
  for (const letter of letters) {
    if (!letter.active) continue
    if (now >= letter.until) {
      paint(letter, -1)
      letter.active = false
      continue
    }
    active = true
    if (now >= letter.next) {
      const current = letter.color
      let next = Math.floor(Math.random() * NAMES.length)
      if (next === current) next = (next + 1) % NAMES.length
      paint(letter, next)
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

function onMove(event: PointerEvent) {
  if (event.pointerType === 'touch' || letters.length === 0) return
  px = event.clientX
  py = event.clientY
  const radius = RADIUS_REM * 16 * rootScale()
  const now = performance.now()
  let fired = false
  for (const letter of letters) {
    if (letter.active) continue
    const dist = Math.hypot(letter.cx - px, letter.cy - py)
    if (dist >= radius) continue
    letter.active = true
    letter.until = now + HOLD + (1 - dist / radius) * HOLD_GAIN
    letter.next = now
    paint(letter, Math.floor(Math.random() * NAMES.length))
    fired = true
  }
  if (fired) wake()
}

export function initColorScramble(): () => void {
  if (typeof window === 'undefined' || typeof CSS === 'undefined' || !('highlights' in CSS)) return () => {}
  if (!window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
    return () => {}
  }
  if (document.documentElement.dataset.motion === 'reduced') return () => {}

  highlights = NAMES.map((name) => {
    const highlight = new Highlight()
    CSS.highlights.set(`scramble-${name}`, highlight)
    return highlight
  })

  let scrollTimer = 0
  let settleTimer = 0
  const onScroll = () => {
    window.clearTimeout(scrollTimer)
    scrollTimer = window.setTimeout(() => scheduleCollect(0), 140)
    window.clearTimeout(settleTimer)
    settleTimer = window.setTimeout(() => scheduleCollect(0), 950)
  }
  const onResize = () => scheduleCollect(140)

  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)

  const observer = new MutationObserver(() => scheduleCollect(160))
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })

  const initial = window.setTimeout(() => scheduleCollect(0), 500)
  const fontPass = document.fonts?.ready
    ? document.fonts.ready.then(() => scheduleCollect(120))
    : Promise.resolve()

  cleanups = [
    () => window.removeEventListener('pointermove', onMove),
    () => window.removeEventListener('scroll', onScroll),
    () => window.removeEventListener('resize', onResize),
    () => observer.disconnect(),
    () => window.clearTimeout(initial),
    () => window.clearTimeout(collectTimer),
    () => {
      window.clearTimeout(scrollTimer)
      window.clearTimeout(settleTimer)
    },
    () => cancelAnimationFrame(raf),
    () => {
      void fontPass
      clearHighlights()
      for (const name of NAMES) CSS.highlights.delete(`scramble-${name}`)
    },
  ]

  return () => {
    for (const cleanup of cleanups) cleanup()
    cleanups = []
    letters = []
    highlights = []
    running = false
  }
}
