import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { effectiveReduced } from './motion'

gsap.registerPlugin(ScrollTrigger)

let lenis: Lenis | null = null
let tick: ((time: number) => void) | null = null
let nativeScroll: (() => void) | null = null
let mediaCleanup: (() => void) | null = null

/**
 * The single smooth-scroll instance for the whole page.
 *
 * Lenis drives scroll, GSAP's ticker drives Lenis so both share one RAF loop,
 * and ScrollTrigger is told to update on every Lenis scroll event. Under
 * reduced motion (system or stored override) there is no Lenis at all: the
 * page scrolls natively and a passive scroll listener keeps ScrollTrigger
 * aligned.
 */
export function initSmoothScroll(): Lenis | null {
  if (lenis || nativeScroll) return lenis

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  if (effectiveReduced()) {
    const onScroll = () => ScrollTrigger.update()
    window.addEventListener('scroll', onScroll, { passive: true })
    nativeScroll = onScroll
    return null
  }

  lenis = new Lenis({
    duration: 0.9,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    syncTouch: false,
    touchMultiplier: 1.6,
  })

  lenis.on('scroll', ScrollTrigger.update)

  tick = (time: number) => {
    lenis?.raf(time * 1000)
  }
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  const onPrefChange = () => {
    if (!reduced.matches) return
    destroySmoothScroll()
    if (!nativeScroll) {
      const onScroll = () => ScrollTrigger.update()
      window.addEventListener('scroll', onScroll, { passive: true })
      nativeScroll = onScroll
    }
  }
  reduced.addEventListener('change', onPrefChange)
  mediaCleanup = () => reduced.removeEventListener('change', onPrefChange)

  document.documentElement.classList.add('has-smooth-scroll')
  ScrollTrigger.refresh()

  return lenis
}

export function getLenis(): Lenis | null {
  return lenis
}

export function destroySmoothScroll() {
  mediaCleanup?.()
  mediaCleanup = null
  if (tick) gsap.ticker.remove(tick)
  tick = null
  lenis?.destroy()
  lenis = null
  document.documentElement.classList.remove('has-smooth-scroll')
}

/** Remove the native fallback listener too, if one was installed. */
export function releaseNativeScroll() {
  if (nativeScroll) {
    window.removeEventListener('scroll', nativeScroll)
    nativeScroll = null
  }
}
