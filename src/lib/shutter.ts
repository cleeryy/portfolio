import { FLASH_ORDER, FLASH } from './palette'
import { effectiveReduced } from './motion'
import { getLenis } from './scroll'

/* ============================================================================
   shutter.ts — pixel shutter for every anchor jump (REF-V14 §2.1 / §2.2)
   ----------------------------------------------------------------------------
   Canvas 2D overlay, 22px cells, Bayer 4×4 + radial distance from the click
   origin, random palette hues. Cover then uncover, each cell eased out with
   easeOutCubic. Constants tuned to land in ~550–750ms on a 1440×900 viewport.
   Reduced motion / no 2D context = onSwap() directly, no canvas.
   ========================================================================== */

const BAYER16 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const CELL = 22
const COVER_DUR = 0.18
const UNCOVER_DUR = 0.2
const RADIAL_COVER = 1.2e-4
const RADIAL_UNCOVER = 1.6e-4
const BAYER_COVER = 0.05
const BAYER_UNCOVER = 0.04
const JITTER = 0.02

type Origin = { x: number; y: number }

type ShutterOptions = {
  origin?: Origin
  onSwap: () => void
  /** Optional extra class on <html> while the sheet is up. */
  className?: string
}

let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let busy: Promise<void> | null = null

function ensureCanvas(): CanvasRenderingContext2D | null {
  if (ctx) return ctx
  const el = document.createElement('canvas')
  el.className = 'pixel-shutter'
  el.setAttribute('aria-hidden', 'true')
  el.style.display = 'none'
  document.body.appendChild(el)
  canvas = el
  ctx = el.getContext('2d')
  return ctx
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3
}

export function shutterAvailable(): boolean {
  return !effectiveReduced() && typeof document !== 'undefined'
}

/**
 * Run the pixel shutter. The returned promise resolves once the sheet is up
 * and down again; cleanup always runs, even if the animation throws.
 */
export function runShutter(options: ShutterOptions): Promise<void> {
  const { origin, onSwap } = options
  if (effectiveReduced() || !('requestAnimationFrame' in window)) {
    onSwap()
    return Promise.resolve()
  }
  if (busy) return busy

  const context = ensureCanvas()
  const el = canvas
  if (!context || !el) {
    onSwap()
    return Promise.resolve()
  }

  const lenis = getLenis()
  const wasStopped = Boolean(lenis?.isStopped)
  let swapped = false
  let raf = 0
  let failsafe = 0
  const html = document.documentElement

  busy = new Promise<void>((resolve) => {
    let finished = false
    const finish = () => {
      if (finished) return
      finished = true
      if (!swapped) {
        swapped = true
        html.classList.remove('is-transitioning')
        try {
          onSwap()
        } catch {
          /* never strand the reader */
        }
      }
      cancelAnimationFrame(raf)
      window.clearTimeout(failsafe)
      context.clearRect(0, 0, el.width, el.height)
      el.style.display = 'none'
      html.classList.remove('is-transitioning')
      if (!wasStopped) lenis?.start()
      busy = null
      resolve()
    }

    try {
      const width = window.innerWidth
      const height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      el.width = Math.round(width * dpr)
      el.height = Math.round(height * dpr)
      el.style.width = `${width}px`
      el.style.height = `${height}px`
      el.style.display = 'block'
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      const rootScale = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
      const cell = CELL * rootScale
      const cols = Math.ceil(width / cell)
      const rows = Math.ceil(height / cell)
      const count = cols * rows
      const ox = origin ? origin.x : width / 2
      const oy = origin ? origin.y : height / 2

      const coverDelays = new Float32Array(count)
      const uncoverDelays = new Float32Array(count)
      const hues = new Uint8Array(count)
      let coverEnd = 0
      let uncoverEnd = 0

      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const index = row * cols + col
          const cx = (col + 0.5) * cell
          const cy = (row + 0.5) * cell
          const dist = Math.hypot(cx - ox, cy - oy)
          const bayer = BAYER16[(row & 3) * 4 + (col & 3)] / 16
          const jitter = Math.random() * JITTER
          coverDelays[index] = dist * RADIAL_COVER + bayer * BAYER_COVER + jitter
          uncoverDelays[index] = dist * RADIAL_UNCOVER + bayer * BAYER_UNCOVER + jitter * 0.5
          hues[index] = Math.floor(Math.random() * FLASH_ORDER.length)
          coverEnd = Math.max(coverEnd, coverDelays[index] + COVER_DUR)
          uncoverEnd = Math.max(uncoverEnd, uncoverDelays[index] + UNCOVER_DUR)
        }
      }

      html.classList.add('is-transitioning')
      if (!wasStopped) lenis?.stop()

      const palette = FLASH_ORDER.map((name) => FLASH[name])
      const start = performance.now()
      const cellReach = cell * Math.SQRT1_2

      const draw = (now: number) => {
        const t = (now - start) / 1000
        context.clearRect(0, 0, width, height)
        if (t < coverEnd) {
          for (let index = 0; index < count; index += 1) {
            const raw = (t - coverDelays[index]) / COVER_DUR
            if (raw <= 0) continue
            const alpha = easeOutCubic(Math.min(1, raw))
            const row = Math.floor(index / cols)
            const col = index % cols
            context.globalAlpha = alpha
            context.fillStyle = palette[hues[index]]
            context.fillRect(col * cell, row * cell, cell + 0.5, cell + 0.5)
          }
        } else {
          if (!swapped && t >= coverEnd - Math.min(0.04, coverEnd * 0.1)) {
            swapped = true
            html.classList.remove('is-transitioning')
            try {
              onSwap()
            } catch {
              /* the finish path resolves regardless */
            }
          }
          const tu = t - coverEnd
          if (tu > 0) {
            for (let index = 0; index < count; index += 1) {
              const raw = (tu - uncoverDelays[index]) / UNCOVER_DUR
              if (raw >= 1) continue
              const alpha = raw <= 0 ? 1 : 1 - easeOutCubic(raw)
              const row = Math.floor(index / cols)
              const col = index % cols
              context.globalAlpha = alpha
              context.fillStyle = palette[hues[index]]
              context.fillRect(col * cell, row * cell, cell + 0.5, cell + 0.5)
            }
          }
          if (tu >= uncoverEnd) {
            finish()
            return
          }
        }
        raf = requestAnimationFrame(draw)
      }

      void cellReach
      raf = requestAnimationFrame(draw)
      failsafe = window.setTimeout(finish, (coverEnd + uncoverEnd) * 1000 + 450)
    } catch {
      finish()
    }
  })

  return busy
}
