import { useSyncExternalStore } from 'react'

/* ============================================================================
   sound.ts — tiny hover click on /v2 only (elizapa recipe)
   ----------------------------------------------------------------------------
   A 25 ms click (public/sounds/click.wav) plays through Web Audio on entering
   a selectable element with a fine pointer: gain 0.18, playbackRate 2^(7/12)
   (+7 semitones). Never on touch, never before the first user gesture
   (pointerdown / keydown), at most one click per 30 ms, and nothing for moving
   between children of the same element. The AudioContext is created lazily
   and the buffer is fetched + decoded once; every failure stays silent.

   The mute toggle is stored in localStorage['portfolio:sound'] (default ON).
   It is rendered in the Menu panel only on /v2 (see MenuPanel extras).
   ========================================================================== */

const STORAGE_KEY = 'portfolio:sound'
const FINE_QUERY = '(hover: hover) and (pointer: fine)'
const SELECTOR =
  'a, button, [role="button"], [role="tab"], summary, [data-cursor], .menu-button, label'
const RATE = Math.pow(2, 7 / 12)
const GAIN = 0.18
const MIN_GAP = 30

let enabled: boolean | null = null
let unlocked = false
let context: AudioContext | null = null
let master: GainNode | null = null
let buffer: AudioBuffer | null = null
let loading: Promise<AudioBuffer | null> | null = null
let lastPlay = 0
const activeSources = new Set<AudioBufferSourceNode>()
const listeners = new Set<() => void>()

function readStored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}

export function isSoundEnabled(): boolean {
  if (enabled === null) enabled = readStored()
  return enabled
}

function notify(): void {
  for (const listener of listeners) listener()
}

function subscribeSound(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useSoundEnabled(): boolean {
  return useSyncExternalStore(subscribeSound, isSoundEnabled, () => true)
}

function loadBuffer(ctx: AudioContext): Promise<AudioBuffer | null> {
  if (!loading) {
    loading = (async () => {
      try {
        const response = await fetch('/sounds/click.wav')
        if (!response.ok) throw new Error('sound fetch failed')
        const data = await response.arrayBuffer()
        const decoded = await ctx.decodeAudioData(data)
        buffer = decoded
        return decoded
      } catch {
        return null
      }
    })()
  }
  return loading
}

function ensureContext(): AudioContext | null {
  if (context) return context
  try {
    const scope = window as Window & { webkitAudioContext?: typeof AudioContext }
    const Ctor = window.AudioContext ?? scope.webkitAudioContext
    if (!Ctor) return null
    const next = new Ctor()
    context = next
    master = next.createGain()
    master.gain.value = isSoundEnabled() ? GAIN : 0
    master.connect(next.destination)
    void loadBuffer(next)
    return next
  } catch {
    context = null
    master = null
    return null
  }
}

function silence(): void {
  if (!context || !master) return
  try {
    const now = context.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.setValueAtTime(0, now)
  } catch {
    /* ignore */
  }
  for (const source of activeSources) {
    try {
      source.stop()
    } catch {
      /* already stopped */
    }
  }
  activeSources.clear()
}

/** Toggle + persist. Turning off silences anything still ringing. */
export function setSoundEnabled(next: boolean): void {
  const value = Boolean(next)
  if (isSoundEnabled() === value) return
  enabled = value
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'on' : 'off')
  } catch {
    /* ignore */
  }
  if (!value) silence()
  else if (unlocked) {
    const ctx = ensureContext()
    if (ctx) {
      try {
        master?.gain.setValueAtTime(GAIN, ctx.currentTime)
      } catch {
        /* ignore */
      }
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    }
  }
  notify()
}

function canPlay(): boolean {
  if (!isSoundEnabled() || !unlocked) return false
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
    .userActivation
  if (activation && !activation.hasBeenActive) return false
  return true
}

function playHover(): void {
  if (!canPlay()) return
  const now = performance.now()
  if (now - lastPlay < MIN_GAP) return
  lastPlay = now
  const ctx = ensureContext()
  if (!ctx || !master || !buffer) return
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  try {
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = RATE
    source.connect(master)
    activeSources.add(source)
    source.onended = () => {
      activeSources.delete(source)
      try {
        source.disconnect()
      } catch {
        /* ignore */
      }
    }
    source.start(0)
  } catch {
    /* silent */
  }
}

function selectableFor(el: Element): Element | null {
  const target = el.closest(SELECTOR)
  if (!target) return null
  if (target.matches('[disabled], [aria-disabled="true"]')) return null
  if (target.closest('[inert], [hidden], [aria-hidden="true"]')) return null
  return target
}

/** Install the delegated hover listener + gesture unlock. Returns its disposer. */
export function initHoverSound(): () => void {
  if (typeof window === 'undefined') return () => {}
  if (!window.matchMedia(FINE_QUERY).matches) return () => {}

  let lastTarget: Element | null = null

  const unlock = () => {
    if (!unlocked) unlocked = true
    if (!isSoundEnabled()) return
    const ctx = ensureContext()
    if (ctx && ctx.state === 'suspended') void ctx.resume().catch(() => {})
  }

  const onOver = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    const raw = event.target
    const target = raw instanceof Element ? selectableFor(raw) : null
    if (target === lastTarget) return
    lastTarget = target
    if (!target) return
    playHover()
  }

  const onLeave = () => {
    lastTarget = null
  }

  window.addEventListener('pointerdown', unlock, { capture: true, passive: true })
  window.addEventListener('keydown', unlock, { capture: true })
  document.addEventListener('pointerover', onOver, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)

  return () => {
    window.removeEventListener('pointerdown', unlock, { capture: true })
    window.removeEventListener('keydown', unlock, { capture: true })
    document.removeEventListener('pointerover', onOver)
    document.documentElement.removeEventListener('pointerleave', onLeave)
  }
}
