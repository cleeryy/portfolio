import { useCallback, useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLang } from '../lib/i18n'
import { scrollToAnchor } from '../lib/anchors'
import { chapterBySectionId, chapterIds, chapterRef, chapters } from '../lib/chapters'
import type { ChapterId } from '../lib/chapters'
import { observeCurrentSection } from '../lib/currentSection'
import { site } from '../content/site'
import LangSwitch from '../ui/LangSwitch'
import { RolloverLabel } from '../ui/Rollover'
import { ui } from '../ui/copy'
import './nav.css'

/* ============================================================================
   NavBar — three zones, five anchors, one progress rule
   ----------------------------------------------------------------------------
   Left: mark + `cleeryy`. Centre: the five chapter anchors, the active one
   marked by a 6px crimson square and ink. Right: FR/EN and, when a CV exists,
   its plate. A 1px progress rule runs along the bottom edge, driven by one
   ScrollTrigger.

   Below 1100px the bar is the mark, the current chapter (`02 · réseau`) and a
   `chapitres` button. Its panel opens in the flow under the bar — the sticky
   header simply grows and pushes the page down; there is no overlay, no scroll
   lock. Rows are 44px, followed by the language pair.

   The bar is sticky, not fixed, so the panel really is in the document flow.
   ========================================================================== */

export default function NavBar() {
  const { pick } = useLang()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<ChapterId>('cover')
  const headerRef = useRef<HTMLElement | null>(null)
  const progressRef = useRef<HTMLSpanElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement | null>(null)

  const cvLink = site.profile.links.find((link) => link.id === 'cv' && link.href !== null)

  /* Current chapter: the section crossing the reading line. */
  useEffect(() => {
    return observeCurrentSection(chapterIds, (id) => {
      if (!id) return
      const chapter = chapterBySectionId(id)
      if (chapter) setActive(chapter.id)
    })
  }, [])

  /* Progress rule: the same ScrollTrigger measurement, written straight to
     the transform (no per-frame React render). */
  useEffect(() => {
    const bar = progressRef.current
    if (!bar) return

    const paint = (self: ScrollTrigger) => {
      bar.style.transform = `scaleX(${self.progress})`
      if (headerRef.current) {
        headerRef.current.dataset.scrolled = self.scroll() > 8 ? 'true' : 'false'
      }
    }

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      invalidateOnRefresh: true,
      onRefresh: paint,
      onUpdate: paint,
    })

    return () => trigger.kill()
  }, [])

  /* Escape closes the panel and returns focus to its button. */
  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [open])

  /* A desktop resize closes the mobile panel. */
  useEffect(() => {
    const query = window.matchMedia('(min-width: 1100px)')
    const onChange = () => {
      if (query.matches) setOpen(false)
    }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const current = chapterBySectionId(active) ?? chapters[0]

  const onAnchor = useCallback(
    (id: string) => {
      return (event: MouseEvent<HTMLAnchorElement>) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        if (open) {
          // Let the in-flow panel collapse before measuring the target: an open
          // panel pushes <main> down by its own height.
          setOpen(false)
          requestAnimationFrame(() => scrollToAnchor(id))
        } else {
          scrollToAnchor(id)
        }
      }
    },
    [open],
  )

  return (
    <header
      className="nav"
      ref={headerRef}
      data-scrolled="false"
      data-open={open ? 'true' : 'false'}
    >
      <div className="nav__inner">
        <a className="nav__brand" href="#cover" onClick={onAnchor('cover')}>
          <RolloverLabel text={ui.brand} />
        </a>

        <nav className="nav__anchors" aria-label={pick(ui.chapters)}>
          {chapters.map((chapter) => (
            <a
              key={chapter.id}
              className="nav__anchor"
              href={`#${chapter.id}`}
              aria-current={active === chapter.id ? 'location' : undefined}
              onClick={onAnchor(chapter.id)}
            >
              <RolloverLabel text={pick(chapter.label)} />
            </a>
          ))}
        </nav>

        <p className="nav__reading" aria-hidden="true">
          <span className="nav__reading-ref">{chapterRef(current.id)}</span>
          <span className="nav__reading-sep">{' · '}</span>
          <span className="nav__reading-name">{pick(current.label)}</span>
        </p>

        <div className="nav__tools">
          <LangSwitch className="nav__lang" />

          {cvLink?.href ? (
            <a
              className="plate-btn nav__cv"
              href={cvLink.href}
              target="_blank"
              rel="noreferrer"
              download
            >
              {pick(ui.cvPdf)}
            </a>
          ) : null}

          <button
            type="button"
            className="nav__toggle"
            ref={toggleRef}
            aria-expanded={open}
            aria-controls="nav-panel"
            onClick={() => setOpen((value) => !value)}
          >
            <span>{open ? pick(ui.close) : pick(ui.chapters)}</span>
          </button>
        </div>
      </div>

      <div className="nav__panel" id="nav-panel" hidden={!open}>
        <nav aria-label={pick(ui.chapters)}>
          <ul className="nav__panel-list">
            {chapters.map((chapter) => (
              <li key={chapter.id}>
                <a
                  className="nav__panel-link"
                  href={`#${chapter.id}`}
                  aria-current={active === chapter.id ? 'location' : undefined}
                  onClick={onAnchor(chapter.id)}
                >
                  <span className="nav__panel-ref">{chapterRef(chapter.id)}</span>
                  <span className="nav__panel-label">{pick(chapter.label)}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav__panel-tools">
          <span className="label">{pick({ en: 'language', fr: 'langue' })}</span>
          <LangSwitch />
        </div>
      </div>

      <span className="nav__progress" ref={progressRef} aria-hidden="true" />
    </header>
  )
}
