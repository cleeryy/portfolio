import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useReducedMotion } from '../lib/motion'
import './cursor.css'

/* ============================================================================
   Cursor — a soft ink dot that morphs to the hovered target (v17)
   ----------------------------------------------------------------------------
   Fine pointers only, and never under reduced motion (native cursor stays).
   One fixed 18×18 <div>, pointer-events none, driven from the existing GSAP
   ticker: position, size, alpha and radius spring toward their targets, then
   the element is moved/scaled with transform only (translate3d + scale). The
   border-radius is divided by the scale so the displayed corner radius stays
   ~9px as a dot and ~8px as a halo.

   At rest: an 18px ink dot at 35% opacity. Over an interactive element
   (links, buttons, tabs, rows), it grows to that element's bounding box
   (4px pad, size capped) at 12% — a soft halo around the link that springs
   back to the dot when leaving. On ink chapters (and the ink menu panel) the
   blob switches to paper; over the paper fiche card inside contact it stays
   ink. The native cursor is hidden only while the pointer is inside the
   window: `html.cursor-on` is added on the first move and removed on leave,
   on blur, on unmount and when motion is reduced.

   Hit-testing is done with closest() on the event target; scrolling
   re-evaluates the element under the pointer (including under the menu
   scrim) and updates the hovered rect, so the halo follows its target.
   ========================================================================== */

const INTERACTIVE =
  'a, button, [role="button"], [role="tab"], summary, [data-cursor], .menu-button'
const FINE_QUERY = '(hover: hover) and (pointer: fine)'
const PAD = 4
const MAX_W = 520
const MAX_H = 200
const SIZE = 18
const REST_ALPHA = 0.35
const HALO_ALPHA = 0.12
const STIFF = 190
const DAMP = 24

type Tone = 'light' | 'dark'

function toneFor(el: Element | null, px: number, py: number): Tone {
  if (!el) return 'light'
  // The contact fiche is a paper island inside an ink chapter; while its
  // circular mask is opening, only the revealed disc is paper.
  const fiche = el.closest<HTMLElement>('.fiche')
  if (fiche) {
    if (!fiche.classList.contains('fiche--mask')) return 'light'
    const radius = Number.parseFloat(fiche.style.getPropertyValue('--fiche-r'))
    if (!Number.isFinite(radius)) return 'light'
    const box = fiche.getBoundingClientRect()
    const cx = box.left + box.width / 2
    const cy = box.top + box.height / 2
    return Math.hypot(px - cx, py - cy) <= radius ? 'light' : 'dark'
  }
  return el.closest('.chapter--ink, .panel, .skip-link, .header[data-tone="dark"]')
    ? 'dark'
    : 'light'
}

function interactiveFor(el: Element | null): Element | null {
  if (!el) return null
  const target = el.closest(INTERACTIVE)
  if (!target) return null
  if (target.matches('[disabled], [aria-disabled="true"]')) return null
  if (target.closest('[inert]')) return null
  return target
}

export default function Cursor() {
  const blobRef = useRef<HTMLDivElement | null>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const blob = blobRef.current
    if (!blob) return
    if (reduced) return
    if (!window.matchMedia(FINE_QUERY).matches) return

    type StyleEl = HTMLDivElement
    const html = document.documentElement

    // cur/tgt = [x, y, width, height, alpha, radius]; fixed-size arrays, no
    // per-frame allocation.
    const cur = [0, 0, SIZE, SIZE, 0, SIZE / 2]
    const vel = [0, 0, 0, 0, 0, 0]
    const tgt = [0, 0, SIZE, SIZE, REST_ALPHA, SIZE / 2]

    let pointerX = 0
    let pointerY = 0
    let tone: Tone = 'light'
    let hovered: Element | null = null
    let active = false
    let settled = true
    let dirtyHit = false

    const el: StyleEl = blob

    const setTone = (next: Tone) => {
      if (next === tone) return
      tone = next
      el.dataset.tone = next
    }

    const measure = () => {
      if (hovered && hovered.isConnected) {
        const r = hovered.getBoundingClientRect()
        if (r.width > 0 && r.height > 0) {
          const fullW = r.width + PAD * 2
          const fullH = r.height + PAD * 2
          const w = Math.min(MAX_W, fullW)
          const h = Math.min(MAX_H, fullH)
          tgt[0] = r.left + (r.width - (w - PAD * 2)) / 2 - PAD
          tgt[1] = r.top + (r.height - (h - PAD * 2)) / 2 - PAD
          tgt[2] = w
          tgt[3] = h
          tgt[4] = HALO_ALPHA
          tgt[5] = 8
          return
        }
      }
      hovered = null
      tgt[0] = pointerX - SIZE / 2
      tgt[1] = pointerY - SIZE / 2
      tgt[2] = SIZE
      tgt[3] = SIZE
      tgt[4] = REST_ALPHA
      tgt[5] = SIZE / 2
    }

    const inspect = (
      under: Element | null,
      allowHover: boolean,
      forcedTone?: Tone,
    ) => {
      const next = allowHover ? interactiveFor(under) : null
      if (next !== hovered) {
        hovered = next
        settled = false
      }
      setTone(forcedTone ?? toneFor(under, pointerX, pointerY))
    }

    /**
     * While the menu is open the shell's children are inert, so hit-testing
     * under the scrim only reaches the shell box. The header's tone follows
     * the current chapter (dark on defense/contact), which is the sheet under
     * the scrim.
     */
    const sheetTone = (): Tone =>
      document.querySelector('.header')?.getAttribute('data-tone') === 'dark'
        ? 'dark'
        : 'light'

    const paint = () => {
      const sx = Math.max(0.05, cur[2] / SIZE)
      const sy = Math.max(0.05, cur[3] / SIZE)
      el.style.transform = `translate3d(${cur[0].toFixed(2)}px, ${cur[1].toFixed(2)}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
      el.style.borderRadius = `${(cur[5] / sx).toFixed(3)}px / ${(cur[5] / sy).toFixed(3)}px`
      el.style.opacity = cur[4].toFixed(3)
    }

    const stackUnderPointer = (): { under: Element | null; overScrim: boolean } => {
      const stack = document
        .elementsFromPoint(pointerX, pointerY)
        .filter((node) => !node.closest('.cursor'))
      const top = stack[0] ?? null
      if (top && top.closest('.menu-scrim')) {
        return { under: null as Element | null, overScrim: true }
      }
      return { under: top, overScrim: false }
    }

    const tick = (_time: number, deltaTime: number) => {
      if (!active) return
      const dt = Math.min(0.034, Math.max(0.001, (deltaTime || 16.7) / 1000))

      if (dirtyHit) {
        dirtyHit = false
        const { under, overScrim } = stackUnderPointer()
        inspect(under, !overScrim, overScrim ? sheetTone() : undefined)
        measure()
      }

      let moving = false
      for (let i = 0; i < 6; i += 1) {
        const accel = (tgt[i] - cur[i]) * STIFF - vel[i] * DAMP
        vel[i] += accel * dt
        cur[i] += vel[i] * dt
        if (Math.abs(tgt[i] - cur[i]) > 0.03 || Math.abs(vel[i]) > 0.06) {
          moving = true
        }
      }

      if (!moving) {
        for (let i = 0; i < 6; i += 1) {
          cur[i] = tgt[i]
          vel[i] = 0
        }
        if (!settled) {
          settled = true
          paint()
        }
        return
      }
      settled = false
      paint()
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      pointerX = event.clientX
      pointerY = event.clientY

      if (!active) {
        active = true
        html.classList.add('cursor-on')
        cur[0] = pointerX - SIZE / 2
        cur[1] = pointerY - SIZE / 2
        cur[2] = SIZE
        cur[3] = SIZE
        cur[4] = REST_ALPHA
        cur[5] = SIZE / 2
        for (let i = 0; i < 6; i += 1) {
          tgt[i] = cur[i]
          vel[i] = 0
        }
        settled = true
        paint()
      }

      const target = event.target instanceof Element ? event.target : null
      const overScrim = Boolean(target && target.closest('.menu-scrim'))
      const under = overScrim ? null : target
      inspect(under, !overScrim, overScrim ? sheetTone() : undefined)
      measure()
      settled = false
    }

    const onEnter = (event: PointerEvent) => {
      onMove(event)
    }

    const onLeave = () => {
      if (!active) return
      active = false
      hovered = null
      settled = true
      for (let i = 0; i < 6; i += 1) vel[i] = 0
      html.classList.remove('cursor-on')
      el.style.opacity = '0'
    }

    const onScroll = () => {
      if (!active) return
      dirtyHit = true
      settled = false
    }

    const onResize = () => {
      if (!active) return
      dirtyHit = true
      settled = false
    }

    gsap.ticker.add(tick)
    window.addEventListener('pointermove', onMove, { passive: true })
    html.addEventListener('pointerenter', onEnter, { passive: true } as AddEventListenerOptions)
    html.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('blur', onLeave)

    return () => {
      gsap.ticker.remove(tick)
      window.removeEventListener('pointermove', onMove)
      html.removeEventListener('pointerenter', onEnter)
      html.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('blur', onLeave)
      html.classList.remove('cursor-on')
      el.style.opacity = '0'
    }
  }, [reduced])

  return <div ref={blobRef} className="cursor" aria-hidden="true" data-tone="light" />
}
