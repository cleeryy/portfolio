import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { anchorClick, initAnchorHash, scrollToAnchor } from '../../lib/anchors'
import { initMotionSystem } from '../../lib/reveal'
import { initScramble } from '../../lib/scramble'
import { initColorScramble } from '../../lib/colorScramble'
import { getLenis } from '../../lib/scroll'
import { effectiveReduced, useReducedMotion } from '../../lib/motion'
import type { ChapterId } from '../../lib/chapters'
import { ui } from '../../ui/copy'
import Cover from '../../sections/cover/Cover'
import Statement from '../../sections/statement/Statement'
import type { StickerPlanEntry, WordFx } from '../../sections/statement/Statement'
import Practice from '../../sections/practice/Practice'
import Contact from '../../sections/contact/Contact'
import Header from '../../chrome/Header'
import MenuPanel from '../../chrome/MenuPanel'
import PageFx from '../../chrome/PageFx'
import Cursor from '../../chrome/Cursor'
import { statementV2 } from '../../content/v2'
import V2Intro from './V2Intro'
import V2Lab from './V2Lab'
import V2Services from './V2Services'
import V2Defense from './V2Defense'
import V2Work from './V2Work'
import { initHoverSound, setSoundEnabled, useSoundEnabled } from './sound'
import './v2.css'

/* ============================================================================
   V2Page — /v2 preview (v24–v25): chrome + intro + statement + visual chapters
   ----------------------------------------------------------------------------
   The "all the v24/v25 modifications" page, built incrementally. Same shell
   and the same eight chapters/ids as Home in the same order: Cover, Statement
   (statementV2 words/title, same scrub + 8 stickers), V2Lab (architecture
   diagram from infra.ts), V2Services (bento modules, organic hover card,
   in-place expansion), V2Defense (ink band, 6-layer chain + 4 visual cards),
   Practice, V2Work (variant C carousel polished, no sticky), Contact. Home
   at `/` is untouched; this route only adds:
   - the CLÉRY intro then 8-pixel assembly (V2Intro, ≤1.5 s, skipped reduced);
   - the fixed film-grain overlay (.v2-grain, below the menu sheet);
   - the arrow-on-dot cursor (html.v2 + Cursor still drawing the dot/halo);
   - the hover click sound + Menu sound toggle and home link (sound.ts);
   - the personal statement, diagram, bento, defense cards and Work carousel.
   ========================================================================== */

const V2_STICKERS: StickerPlanEntry[] = [
  { kind: 'terminal', after: 9 }, // … en B3 SRC. [>_]
  { kind: 'bolt', after: 18 }, // une entreprise [bolt] informatique…
  { kind: 'eye', after: 26 }, // … à Toulouse, [eye] passionné…
  { kind: 'shield', after: 31 }, // … et de sécurité. [shield]
  { kind: 'server', after: 35 }, // mon homelab : [server]
  { kind: 'disk', after: 41 }, // … 41 services. [disk]
  { kind: 'lock', after: 47 }, // … cybersécurité : [lock]
  { kind: 'bug', after: 50 }, // … SOC ou offensif, [bug]
]

const V2_WORD_FX: Record<number, WordFx> = {
  0: 'slide-left', // J'ai / I'm
  21: 'slide-right', // mai / May
  36: 'slide-right', // 2
  48: 'slide-left', // SOC
  49: 'flip', // ou / or
}

const V2_STATEMENT = {
  words: statementV2.words,
  title: statementV2.title,
  stickerPlan: V2_STICKERS,
  wordFx: V2_WORD_FX,
}

const COPY = {
  title: { en: 'Cléry Arque-Ferradou — v2 (preview)', fr: 'Cléry Arque-Ferradou — v2 (aperçu)' } as Bi,
  sound: { en: 'sound', fr: 'son' } as Bi,
  site: { en: 'site', fr: 'site' } as Bi,
  home: { en: 'home (/)', fr: 'accueil (/)' } as Bi,
} as const

export default function V2Page() {
  const { pick, lang } = useLang()
  const reduced = useReducedMotion()
  const soundOn = useSoundEnabled()
  const [menuOpen, setMenuOpen] = useState(false)
  const [locked, setLocked] = useState(false)

  const siteRef = useRef<HTMLDivElement | null>(null)
  const shellRef = useRef<HTMLDivElement | null>(null)
  const toggleRef = useRef<HTMLButtonElement | null>(null)
  const savedScroll = useRef(0)
  const skipRestore = useRef(false)
  const pendingFocus = useRef(false)
  const wasLocked = useRef(false)
  const lockedRef = useRef(false)
  const closeTimer = useRef<number | null>(null)
  const openFrame = useRef(0)

  useEffect(() => initMotionSystem(), [])
  useEffect(() => initAnchorHash(), [])
  useEffect(() => initScramble(), [])
  useEffect(() => initColorScramble(), [])
  useEffect(() => initHoverSound(), [])

  /* Scope the v2-only details (arrow cursor over the dot, grain, menu). */
  useEffect(() => {
    const html = document.documentElement
    html.classList.add('v2')
    return () => {
      html.classList.remove('v2')
    }
  }, [])

  /* Preview title, restored on unmount. */
  useEffect(() => {
    const previous = document.title
    document.title = pick(COPY.title)
    return () => {
      document.title = previous
    }
  }, [lang, pick])

  /* Reduced motion: no intro. Make sure the shell is ready without it. */
  useLayoutEffect(() => {
    if (!reduced) return
    const html = document.documentElement
    html.classList.add('is-ready')
    html.classList.remove('is-loading')
  }, [reduced])

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
      cancelAnimationFrame(openFrame.current)
    }
  }, [])

  useEffect(() => {
    lockedRef.current = locked
  }, [locked])

  /* When the lock is applied, keep the shell's internal scroll aligned with
     the page so the shifted sheet still shows the same spot. */
  useLayoutEffect(() => {
    if (!locked) return
    wasLocked.current = true
    const shell = shellRef.current
    if (shell) shell.scrollTop = savedScroll.current
    let second = 0
    openFrame.current = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setMenuOpen(true))
      openFrame.current = second
    })
    return () => {
      cancelAnimationFrame(openFrame.current)
    }
  }, [locked])

  /* Unlock: restore page scroll, Lenis and focus (unless a chapter jump
     already took over through closeForNavigate). */
  useEffect(() => {
    if (locked) return
    if (!wasLocked.current) return
    wasLocked.current = false
    document.documentElement.classList.remove('menu-open')
    const lenis = getLenis()
    if (skipRestore.current) {
      skipRestore.current = false
      lenis?.start()
      lenis?.resize()
      if (lenis) lenis.scrollTo(window.scrollY, { immediate: true, force: true })
      return
    }
    const targetY = savedScroll.current
    window.scrollTo(0, targetY)
    lenis?.start()
    lenis?.resize()
    if (lenis) lenis.scrollTo(targetY, { immediate: true, force: true })
    requestAnimationFrame(() => {
      window.scrollTo(0, targetY)
    })
    if (pendingFocus.current) {
      pendingFocus.current = false
      toggleRef.current?.focus()
    }
  }, [locked])

  const openMenu = useCallback(() => {
    if (lockedRef.current) return
    savedScroll.current = window.scrollY
    skipRestore.current = false
    pendingFocus.current = false
    getLenis()?.stop()
    document.documentElement.classList.add('menu-open')
    setLocked(true)
  }, [])

  const closeMenu = useCallback((restoreFocus = true) => {
    pendingFocus.current = restoreFocus
    setMenuOpen(false)
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    const delay = effectiveReduced() ? 170 : 920
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null
      setLocked(false)
    }, delay)
  }, [])

  /* Synchronously put the page back in normal flow under the shutter, before
     scrollToAnchor measures the target. Only does DOM work when locked. */
  const closeForNavigate = useCallback(() => {
    if (!lockedRef.current) return
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
    pendingFocus.current = false
    skipRestore.current = true
    const site = siteRef.current
    const shell = shellRef.current
    site?.classList.remove('is-shown', 'is-locked')
    if (shell) {
      shell.scrollTop = 0
      const inner = shell.querySelector<HTMLElement>('.shell__inner')
      if (inner) {
        inner.inert = false
        inner.removeAttribute('inert')
      }
    }
    lockedRef.current = false
    document.documentElement.classList.remove('menu-open')
    setMenuOpen(false)
    setLocked(false)
    void (site?.offsetHeight ?? 0)
  }, [])

  const handleMenuNavigate = useCallback(
    (id: ChapterId, origin?: { x: number; y: number }) => {
      void scrollToAnchor(id, { origin, beforeSwap: closeForNavigate })
    },
    [closeForNavigate],
  )

  const handleHome = useCallback(
    (origin: { x: number; y: number }) => {
      void scrollToAnchor('cover', { origin, beforeSwap: closeForNavigate })
    },
    [closeForNavigate],
  )

  return (
    <>
      <a className="skip-link" href="#statement" onClick={anchorClick('statement')}>
        {pick(ui.skip)}
      </a>
      {reduced ? null : <V2Intro />}
      <div
        className={`site${locked ? ' is-locked' : ''}${menuOpen ? ' is-shown' : ''}`}
        ref={siteRef}
      >
        <div className="site__dark" aria-hidden="true" />
        <MenuPanel
          open={menuOpen}
          onClose={closeMenu}
          onNavigate={handleMenuNavigate}
          extras={{
            sound: {
              label: pick(COPY.sound),
              enabled: soundOn,
              onToggle: () => setSoundEnabled(!soundOn),
            },
            home: {
              label: pick(COPY.site),
              text: pick(COPY.home),
              href: '/',
            },
          }}
        />
        {menuOpen ? (
          <button
            type="button"
            className="menu-scrim"
            aria-label={pick(ui.closeMenu)}
            tabIndex={-1}
            onClick={() => closeMenu(true)}
          />
        ) : null}
        <div className="shell" ref={shellRef}>
          <PageFx />
          <Header menuOpen={menuOpen} onOpenMenu={openMenu} onHome={handleHome} toggleRef={toggleRef} />
          <div className="shell__inner" inert={locked}>
            <main id="top">
              <Cover />
              <Statement {...V2_STATEMENT} />
              <V2Lab />
              <V2Services />
              <V2Defense />
              <Practice />
              <V2Work />
              <Contact />
            </main>
          </div>
        </div>
      </div>
      <div className="v2-grain" aria-hidden="true" />
      <Cursor />
    </>
  )
}
