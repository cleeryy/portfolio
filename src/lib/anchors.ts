import type { MouseEvent } from 'react'
import { getLenis } from './scroll'

/* ============================================================================
   anchors.ts — the page's only navigation is five anchors
   ----------------------------------------------------------------------------
   No router, no second route, no overlay. A click on an anchor scrolls with
   Lenis (native when reduced motion is on), updates the hash, and moves
   keyboard focus onto the chapter heading so a screen reader hears where the
   reader landed. The heading carries `tabindex="-1"` and its id is
   `<chapter>-title`.
   ========================================================================== */

function navHeight(): number {
  const row = document.querySelector<HTMLElement>('.nav__inner') ?? document.querySelector<HTMLElement>('.nav')
  return row ? row.offsetHeight : 0
}

function headingFor(id: string): HTMLElement | null {
  return (
    document.getElementById(`${id}-title`) ??
    document.querySelector<HTMLElement>(`#${id} h1, #${id} h2`)
  )
}

export function scrollToAnchor(
  id: string,
  options: { updateHash?: boolean; focus?: boolean } = {},
): void {
  const target = document.getElementById(id)
  if (!target) return

  const { updateHash = true, focus = true } = options

  if (updateHash && window.location.hash !== `#${id}`) {
    try {
      window.history.pushState(null, '', `#${id}`)
    } catch {
      /* a failed push must not strand the reader */
    }
  }

  const offset = -navHeight()
  const lenis = getLenis()
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 0.9 })
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset
    window.scrollTo({ top: Math.max(0, top), behavior: 'auto' })
  }

  if (focus) {
    const heading = headingFor(id)
    if (heading) {
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
      heading.setAttribute('data-anchor-title', '')
      heading.focus({ preventScroll: true })
    }
  }
}

/** Click handler for a same-page anchor: plain left clicks only. */
export function anchorClick(id: string): (event: MouseEvent<HTMLAnchorElement>) => void {
  return (event) => {
    if (event.defaultPrevented) return
    if (event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    scrollToAnchor(id)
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
        requestAnimationFrame(() => scrollToAnchor(id, { updateHash: false }))
      })
    } catch {
      /* malformed escape: ignore */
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
