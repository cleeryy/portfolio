import type { MouseEvent } from 'react'
import { getLenis } from './scroll'
import { runShutter } from './shutter'
import { effectiveReduced } from './motion'

/* ============================================================================
   anchors.ts — seven anchors, shutter on every jump
   ----------------------------------------------------------------------------
   A click on an anchor (or a menu link) covers the page with the pixel shutter,
   swaps scroll + hash under cover, focuses the chapter H2, and uncovers. No
   router, no second page. Landing on a hash and back/forward work natively.
   ========================================================================== */

export function headingFor(id: string): HTMLElement | null {
  return (
    document.getElementById(`${id}-title`) ??
    document.querySelector<HTMLElement>(`#${id} h1, #${id} h2`)
  )
}

function focusHeading(id: string) {
  const heading = headingFor(id)
  if (!heading) return
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
  heading.setAttribute('data-anchor-title', '')
  heading.focus({ preventScroll: true })
}

function jump(id: string, updateHash: boolean, focus: boolean) {
  const target = document.getElementById(id)
  if (!target) return
  if (updateHash && window.location.hash !== `#${id}`) {
    try {
      window.history.pushState(null, '', `#${id}`)
    } catch {
      /* ignore */
    }
  }
  const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY)
  // Native scroll first (works even while the sheet is fixed or Lenis is
  // stopped), then resync Lenis' internal position when it is present.
  window.scrollTo({ top, behavior: 'auto' })
  const lenis = getLenis()
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(top, { immediate: true, force: true })
  }
  if (!target.classList.contains('is-arrived')) target.classList.add('is-arrived')
  if (focus) focusHeading(id)
}

export type AnchorOptions = {
  updateHash?: boolean
  focus?: boolean
  /** Click coordinates; the shutter opens from there. */
  origin?: { x: number; y: number }
  /** Skip the shutter (hash landing, reduced motion). */
  instant?: boolean
  /** Runs synchronously under cover, just before the scroll + focus. */
  beforeSwap?: () => void
}

export function scrollToAnchor(id: string, options: AnchorOptions = {}): Promise<void> {
  const { updateHash = true, focus = true, origin, instant = false, beforeSwap } = options
  const target = document.getElementById(id)
  if (!target) return Promise.resolve()

  const swap = () => {
    beforeSwap?.()
    jump(id, updateHash, focus)
  }

  if (instant || effectiveReduced()) {
    swap()
    return Promise.resolve()
  }

  return runShutter({
    origin,
    onSwap: swap,
  })
}

/** Click handler for a same-page anchor: plain left clicks only. */
export function anchorClick(id: string): (event: MouseEvent<HTMLAnchorElement>) => void {
  return (event) => {
    if (event.defaultPrevented) return
    if (event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    void scrollToAnchor(id, { origin: { x: event.clientX, y: event.clientY } })
  }
}

/** Landing on a hash, and browser back/forward between hashes. */
export function initAnchorHash(): () => void {
  let frame = 0

  const land = () => {
    const hash = window.location.hash.slice(1)
    if (!hash) return
    try {
      const id = decodeURIComponent(hash)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          const target = document.getElementById(id)
          if (!target) return
          const top = target.getBoundingClientRect().top + window.scrollY
          window.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
          target.classList.add('is-arrived')
          focusHeading(id)
        })
      })
    } catch {
      /* ignore */
    }
  }

  if (window.location.hash.length > 1) {
    frame = requestAnimationFrame(() => {
      requestAnimationFrame(land)
    })
  }

  const onHashChange = () => {
    const id = window.location.hash.slice(1)
    if (!id) return
    try {
      scrollToAnchor(decodeURIComponent(id), { updateHash: false })
    } catch {
      /* ignore */
    }
  }

  window.addEventListener('hashchange', onHashChange)
  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('hashchange', onHashChange)
  }
}
