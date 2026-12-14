import { useEffect, useRef, useState } from 'react'
import type { MouseEvent, RefObject } from 'react'
import { useLang } from '../lib/i18n'
import { chapterDef, chapterIds } from '../lib/chapters'
import type { ChapterId } from '../lib/chapters'
import { observeCurrentSection } from '../lib/currentSection'
import { site } from '../content/site'
import { ui } from '../ui/copy'
import { FLASH } from '../lib/palette'
import './header.css'

type HeaderProps = {
  menuOpen: boolean
  onOpenMenu: () => void
  onHome: (origin: { x: number; y: number }) => void
  toggleRef: RefObject<HTMLButtonElement | null>
}

const MARK_COLORS = [FLASH.blue, FLASH.red, FLASH.yellow, FLASH.pink]

function parisClock(date: Date): { label: string; iso: string } {
  const label = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return { label, iso: date.toISOString() }
}

/**
 * Fixed 12-column header: pixel wordmark, chapter + name cell, Toulouse clock
 * cell, Menu button. Tone switches to paper over ink chapters.
 */
export default function Header({ menuOpen, onOpenMenu, onHome, toggleRef }: HeaderProps) {
  const { pick } = useLang()
  const [current, setCurrent] = useState<ChapterId>('cover')
  const [now, setNow] = useState(() => parisClock(new Date()))
  const [hop, setHop] = useState(false)
  const hopTimer = useRef<number | null>(null)

  useEffect(() => observeCurrentSection(chapterIds, (id) => {
    if (id) setCurrent(id as ChapterId)
  }), [])

  useEffect(() => {
    const tick = () => setNow(parisClock(new Date()))
    const delay = 60_000 - (Date.now() % 60_000)
    let interval = 0
    const timeout = window.setTimeout(() => {
      tick()
      interval = window.setInterval(tick, 60_000)
    }, delay)
    return () => {
      window.clearTimeout(timeout)
      if (interval) window.clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (hopTimer.current !== null) window.clearTimeout(hopTimer.current)
    }
  }, [])

  const tone = current === 'defense' || current === 'contact' ? 'dark' : 'light'
  const chapter = chapterDef(current)
  const place = site.contact.status.place

  const onBrand = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    setHop(false)
    requestAnimationFrame(() => setHop(true))
    if (hopTimer.current !== null) window.clearTimeout(hopTimer.current)
    hopTimer.current = window.setTimeout(() => setHop(false), 900)
    onHome({ x: event.clientX, y: event.clientY })
  }

  return (
    <header className="header" data-tone={tone}>
      <a
        className={hop ? 'logo is-hopping' : 'logo'}
        href="#cover"
        onClick={onBrand}
        aria-label={`${ui.brand} — ${pick(ui.backToTop)}`}
        data-press=""
      >
        <span className="logo__mark" aria-hidden="true">
          {MARK_COLORS.map((color, index) => (
            <span
              key={color}
              className="logo__pixel"
              style={{ background: color, ['--i' as string]: index }}
            />
          ))}
        </span>
        <span className="logo__word" aria-hidden="true">
          {ui.brand}
        </span>
      </a>

      <p className="header__cell header__cell--chapter">
        <span className="header__paren" aria-hidden="true">
          (
        </span>
        {pick(chapter.label)}
        <span className="header__paren" aria-hidden="true">
          )
        </span>{' '}
        {site.profile.name}
      </p>

      <p className="header__cell header__cell--place">
        {place}, France —{' '}
        <time className="header__time" dateTime={now.iso}>
          {now.label} CET
        </time>
      </p>

      <button
        type="button"
        ref={toggleRef}
        className="menu-button"
        aria-label={menuOpen ? pick(ui.closeMenu) : pick(ui.openMenu)}
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        data-press=""
        onClick={onOpenMenu}
      >
        <span className="menu-button__label">{pick(ui.menuButton)}</span>
        <span className="menu-button__square" aria-hidden="true" />
      </button>
    </header>
  )
}
