import { effectiveReduced } from './motion'

/* ============================================================================
   reveal.ts — arrival observer, press feedback (v14)
   ----------------------------------------------------------------------------
   CSS drives the line reveals (.reveal / .reveal__in) and the hero chars; this
   module only decides WHEN a chapter is arrived. Each `main > section[id]`
   gets `is-arrived` once it enters the reading band (once per section, replay
   on anchor jumps is handled by anchors.ts). No GSAP ScrollTrigger needed.
   ========================================================================== */

export function initMotionSystem(): () => void {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'))
  const revealAll = () => {
    for (const section of sections) section.classList.add('is-arrived')
  }

  // Reduced motion: final states at once.
  if (effectiveReduced() || typeof IntersectionObserver === 'undefined') {
    revealAll()
    return () => {}
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-arrived')
        observer.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  )

  for (const section of sections) {
    // Sections already in view on load are arrived immediately.
    const rect = section.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
      section.classList.add('is-arrived')
    } else {
      observer.observe(section)
    }
  }

  // Press feedback: scale .94 for 80ms on press, spring back on release.
  const animations = new WeakMap<Element, Animation>()
  const press = (el: HTMLElement, down: boolean, spring: boolean) => {
    const reduced = effectiveReduced()
    const prev = animations.get(el)
    prev?.cancel()
    const property = reduced ? 'opacity' : 'scale'
    const current = getComputedStyle(el)[property as 'opacity' | 'scale']
    const from = current === 'none' ? '1' : current
    const to = down ? (reduced ? '0.6' : '0.94') : '1'
    const duration = down ? 80 : reduced ? 80 : spring ? 500 : 300
    const easing = down ? 'cubic-bezier(0.6, 0, 0.3, 1)' : spring ? 'cubic-bezier(0.3, 1.4, 0.5, 1)' : 'cubic-bezier(0.6, 0, 0.3, 1)'
    const anim = el.animate([{ [property]: from }, { [property]: to }], {
      duration,
      easing,
      fill: 'forwards',
    })
    animations.set(el, anim)
    if (!down) {
      anim.onfinish = () => {
        if (animations.get(el) === anim) {
          anim.cancel()
          animations.delete(el)
        }
      }
    }
  }

  let pressed: HTMLElement | null = null
  let pressedId = 0
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (!event.isPrimary) return
    const target = (event.target as Element | null)?.closest<HTMLElement>('[data-press]')
    if (!target) return
    if (pressed && pressed !== target) press(pressed, false, true)
    pressed = target
    pressedId = event.pointerId
    press(target, true, false)
  }
  const onUp = (event: PointerEvent) => {
    if (!pressed || event.pointerId !== pressedId) return
    const target = pressed
    pressed = null
    press(target, false, true)
  }
  const onCancel = () => {
    if (!pressed) return
    const target = pressed
    pressed = null
    press(target, false, false)
  }

  document.addEventListener('pointerdown', onDown, { passive: true })
  document.addEventListener('pointerup', onUp, { passive: true })
  document.addEventListener('pointercancel', onCancel, { passive: true })

  return () => {
    observer.disconnect()
    document.removeEventListener('pointerdown', onDown)
    document.removeEventListener('pointerup', onUp)
    document.removeEventListener('pointercancel', onCancel)
  }
}
