import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent } from 'react'
import { useLang } from '../lib/i18n'
import { chapters, chapterIds, chapterDef } from '../lib/chapters'
import type { ChapterId } from '../lib/chapters'
import { observeCurrentSection } from '../lib/currentSection'
import { site } from '../content/site'
import { FLASH, FLASH_ORDER } from '../lib/palette'
import { effectiveReduced } from '../lib/motion'
import { ui } from '../ui/copy'
import LangSwitch from '../ui/LangSwitch'
import './menu.css'

export type MenuPanelExtras = {
  /** v2 only: sound toggle row (already localised). */
  sound: { label: string; enabled: boolean; onToggle: () => void }
  /** v2 only: discreet link back to the live Home page. */
  home: { label: string; text: string; href: string }
}

type MenuPanelProps = {
  open: boolean
  onClose: (restoreFocus?: boolean) => void
  onNavigate: (id: ChapterId, origin?: { x: number; y: number }) => void
  /** Optional extra meta rows (used by /v2); Home passes nothing. */
  extras?: MenuPanelExtras
}

const PAD2 = (value: number) => String(value).padStart(2, '0')

/**
 * Right-hand ink sheet: 8 chapter links (glyph, per-letter hop, serif index),
 * FR/EN switch, availability, email and socials. The little glyphs cycle
 * shape and colour every 2.2s while the sheet is open (decorative, frozen
 * under reduced motion). Dialog semantics, focus trap, Esc, inert while
 * closed; the scrim and the close button restore focus.
 */
export default function MenuPanel({ open, onClose, onNavigate, extras }: MenuPanelProps) {
  const { pick, lang } = useLang()
  const panelRef = useRef<HTMLElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [current, setCurrent] = useState<ChapterId>('cover')
  const [glyphPhase, setGlyphPhase] = useState(() => Math.floor(Math.random() * 42))

  useEffect(() => {
    return observeCurrentSection(chapterIds, (id) => {
      if (id) setCurrent(id as ChapterId)
    })
  }, [])

  useEffect(() => {
    if (!open || effectiveReduced()) return
    const timer = window.setInterval(() => {
      setGlyphPhase((value) => (value + 1) % 42)
    }, 2200)
    return () => window.clearInterval(timer)
  }, [open])

  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => closeRef.current?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose(true)
        return
      }
      if (event.key !== 'Tab') return
      const panel = panelRef.current
      if (!panel) return
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      ).filter((el) => el.getClientRects().length > 0)
      if (focusable.length === 0) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey) {
        if (active === first || !panel.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !panel.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  const links = site.profile.links.filter((link) => link.href !== null)
  const email = links.find((link) => link.id === 'email')
  const cv = links.find((link) => link.id === 'cv')
  const socials = links.filter((link) => link.id !== 'email' && link.id !== 'cv')

  const handleAnchor = (id: string, event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const origin =
      event.detail > 0 ? { x: event.clientX, y: event.clientY } : undefined
    onNavigate(id as ChapterId, origin)
  }

  const availability = pick(site.profile.availability.start)
  const currentLabel = pick(chapterDef(current).label)

  return (
    <aside
      id="site-menu"
      className="panel"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${ui.brand} · ${pick(ui.menuButton)}`}
      aria-hidden={!open}
      inert={!open}
    >
      <div className="panel__bar">
        <span className="panel__logo" aria-hidden="true">
          {ui.brand}
        </span>
        <button
          type="button"
          className="panel__close"
          ref={closeRef}
          data-press=""
          onClick={() => onClose(true)}
        >
          <span>{pick(ui.closeButton)}</span>
          <span className="panel__square" aria-hidden="true" />
        </button>
      </div>

      <nav className="panel__nav" aria-label={pick(ui.chapters)}>
        {chapters.map((chapter, index) => {
          const label = pick(chapter.label)
          const shape = (index + glyphPhase) % 7
          const color = FLASH[FLASH_ORDER[(index + glyphPhase) % FLASH_ORDER.length]]
          const isHopping = hover === index
          const classes = ['panel-link', current === chapter.id ? 'is-current' : '', isHopping ? 'is-hopping' : '']
            .filter(Boolean)
            .join(' ')
          return (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className={classes}
              aria-label={label}
              aria-current={current === chapter.id ? 'true' : undefined}
              data-press=""
              style={{ '--i': index } as CSSProperties}
              onClick={(event) => handleAnchor(chapter.id, event)}
              onPointerEnter={() => setHover(index)}
              onPointerLeave={() => setHover((value) => (value === index ? null : value))}
              onFocus={() => setHover(index)}
              onBlur={() => setHover((value) => (value === index ? null : value))}
            >
              <span
                key={shape}
                className="link__glyph"
                aria-hidden="true"
                data-shape={shape}
                style={{ '--glyph': color } as CSSProperties}
              />
              <span className="panel-link__text" aria-hidden="true">
                {Array.from(label).map((char, k) => (
                  <span
                    key={k}
                    className="link__char"
                    style={
                      {
                        '--k': k,
                        '--hop': FLASH[FLASH_ORDER[(index + k) % FLASH_ORDER.length]],
                      } as CSSProperties
                    }
                  >
                    {char}
                  </span>
                ))}
              </span>
              <span className="link__num" aria-hidden="true">
                {PAD2(index + 1)}
              </span>
            </a>
          )
        })}
      </nav>

      <dl className="panel__info">
        <div style={{ '--j': 0 } as CSSProperties}>
          <dt>{pick(ui.language)}</dt>
          <dd>
            <LangSwitch />
          </dd>
        </div>
        <div style={{ '--j': 1 } as CSSProperties}>
          <dt>{pick(ui.availability)}</dt>
          <dd>{availability}</dd>
        </div>
        <div style={{ '--j': 2 } as CSSProperties}>
          <dt>{pick(ui.sayHello)}</dt>
          <dd>
            {email?.href ? (
              <a className="panel__mail" href={email.href} onClick={() => onClose(false)}>
                {pick(email.note)}
              </a>
            ) : null}
          </dd>
        </div>
        <div style={{ '--j': 3 } as CSSProperties}>
          <dt>{pick(ui.menuElsewhere)}</dt>
          <dd>
            <span className="panel__socials">
              {cv?.href ? (
                <a href={cv.href} target="_blank" rel="noreferrer" download onClick={() => onClose(false)}>
                  {pick(ui.cvPdf)}
                </a>
              ) : null}
              {socials.map((link) =>
                link.href ? (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => onClose(false)}
                  >
                    {link.label}
                  </a>
                ) : null,
              )}
            </span>
          </dd>
        </div>
        {extras ? (
          <>
            <div style={{ '--j': 4 } as CSSProperties}>
              <dt>{extras.sound.label}</dt>
              <dd>
                <button
                  type="button"
                  className="panel__sound"
                  aria-pressed={extras.sound.enabled}
                  onClick={extras.sound.onToggle}
                >
                  {extras.sound.enabled ? 'on' : 'off'}
                </button>
              </dd>
            </div>
            <div style={{ '--j': 5 } as CSSProperties}>
              <dt>{extras.home.label}</dt>
              <dd>
                <a className="panel__mail" href={extras.home.href} onClick={() => onClose(false)}>
                  {extras.home.text}
                </a>
              </dd>
            </div>
          </>
        ) : null}
      </dl>

      <span className="sr-only" aria-live="polite">
        {lang === 'fr' ? `chapitre courant : ${currentLabel}` : `current chapter: ${currentLabel}`}
      </span>
    </aside>
  )
}
