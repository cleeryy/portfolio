import { useCallback, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { useLang } from '../lib/i18n'
import { scrollToAnchor } from '../lib/anchors'
import { ui } from '../ui/copy'
import MenuOverlay from './MenuOverlay'
import './rail.css'

/* ============================================================================
   RailNav — thunderbird rail (desktop) / torn top bar (mobile)
   ----------------------------------------------------------------------------
   Wordmark top, burger middle, vertical SCROLL bottom. The burger opens the
   full-screen MenuOverlay; closing it (Esc, close button, anchor click) is
   handled with focus returned to the burger unless an anchor takes focus.
   ========================================================================== */

export default function RailNav() {
  const { pick } = useLang()
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement | null>(null)

  const close = useCallback((restoreFocus = true) => {
    setOpen(false)
    if (restoreFocus) {
      requestAnimationFrame(() => toggleRef.current?.focus())
    }
  }, [])

  const onBrand = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (open) {
      close(false)
      requestAnimationFrame(() => scrollToAnchor('cover'))
    } else {
      scrollToAnchor('cover')
    }
  }

  return (
    <>
      <header className="rail">
        <a className="rail__brand" href="#cover" onClick={onBrand} aria-label={ui.brand}>
          <span aria-hidden="true">CLE</span>
          <span aria-hidden="true">ERYY</span>
        </a>

        <button
          type="button"
          className="rail__burger"
          ref={toggleRef}
          aria-label={open ? pick(ui.closeMenu) : pick(ui.openMenu)}
          aria-expanded={open}
          aria-controls="menu-overlay"
          onClick={() => (open ? close() : setOpen(true))}
        >
          <span className="rail__burger-line" aria-hidden="true" />
          <span className="rail__burger-line" aria-hidden="true" />
        </button>

        <span className="rail__scroll" aria-hidden="true">
          {pick(ui.scroll)}
        </span>
      </header>

      <MenuOverlay open={open} onClose={close} />
    </>
  )
}
