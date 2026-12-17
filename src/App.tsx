import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Home from './pages/home/Home'
import Legal from './pages/legal/Legal'
import { legalDocs } from './content/legal'
import Header from './chrome/Header'
import MenuPanel from './chrome/MenuPanel'
import SiteLoader from './chrome/SiteLoader'
import PageFx from './chrome/PageFx'
import Cursor from './chrome/Cursor'
import { useLang } from './lib/i18n'
import { initMotionSystem } from './lib/reveal'
import { anchorClick, initAnchorHash, scrollToAnchor } from './lib/anchors'
import { initScramble } from './lib/scramble'
import { initColorScramble } from './lib/colorScramble'
import { getLenis } from './lib/scroll'
import { effectiveReduced } from './lib/motion'
import type { ChapterId } from './lib/chapters'
import { ui } from './ui/copy'

const Preview = lazy(() => import('./pages/preview/Preview'))
const V2Page = lazy(() => import('./pages/v2/V2Page'))
const Inspirations = lazy(() => import('./pages/inspirations/Inspirations'))

/**
 * The shell: loader, fixed header inside a sliding paper sheet, pixel-trail
 * canvas, right-hand ink menu panel, seven chapters. Menu open locks the
 * shell fixed (preserving scrollTop), slides/rotates it −2.5°, stops Lenis;
 * closing restores scroll, Lenis and focus unless a chapter jump takes over.
 */
function HomeShell() {
  const { pick } = useLang()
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

  /* Home keeps its own document title + canonical when rendered directly or
     after a legal route (the legal page restores these in its cleanup). */
  useEffect(() => {
    document.title = 'cleeryy · network, security, work'
    document
      .querySelector<HTMLLinkElement>('link[rel="canonical"]')
      ?.setAttribute('href', 'https://cleeryy.com/')
    document
      .querySelector<HTMLMetaElement>('meta[property="og:url"]')
      ?.setAttribute('content', 'https://cleeryy.com/')
  }, [])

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
    // Force a layout read so the next measurement sees the normal flow.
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
      <SiteLoader />
      <div
        className={`site${locked ? ' is-locked' : ''}${menuOpen ? ' is-shown' : ''}`}
        ref={siteRef}
      >
        <div className="site__dark" aria-hidden="true" />
        <MenuPanel open={menuOpen} onClose={closeMenu} onNavigate={handleMenuNavigate} />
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
            <Home />
          </div>
        </div>
      </div>
      <Cursor />
    </>
  )
}

/** Normalise a pathname for the two legal routes (trailing slash tolerated). */
function legalPath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, '')
  return trimmed === '' ? '/' : trimmed
}

/**
 * One-page app + two direct legal routes + the temporary preview routes.
 * `/mentions-legales` and `/confidentialite` render the paper legal document,
 * `/apercu-projets` the v23 comparison page, `/v2` the v24 preview page;
 * every other path (including unknown ones) renders the Home sheet.
 */
export default function App() {
  const path = typeof window === 'undefined' ? '/' : legalPath(window.location.pathname)
  if (path === legalDocs.legal.path) return <Legal doc={legalDocs.legal} />
  if (path === legalDocs.privacy.path) return <Legal doc={legalDocs.privacy} />
  if (path === '/apercu-projets') {
    return (
      <Suspense fallback={null}>
        <Preview />
      </Suspense>
    )
  }
  if (path === '/v2') {
    return (
      <Suspense fallback={null}>
        <V2Page />
      </Suspense>
    )
  }
  if (path === '/inspirations') {
    return (
      <Suspense fallback={null}>
        <Inspirations />
      </Suspense>
    )
  }
  return <HomeShell />
}
