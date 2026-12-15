import { useEffect, useRef } from 'react'
import { effectiveReduced } from '../lib/motion'
import { FLASH, FLASH_ORDER, SEGMENT_COLORS } from '../lib/palette'
import { inventory } from '../content/inventory'
import './fx.css'

/* ============================================================================
   PageFx — grid pixel trail + slack rope (v15)
   ----------------------------------------------------------------------------
   One fixed 2D canvas behind the paper chapters, DPR ≤ 2, one ticker.

   Trail: a pixel-editor grid (22px cells). The pointer lights the cells it
   crosses (a continuous run between two moves, never overlapping), plus a
   thin neighbour pass; each cell keeps its own colour and lifetime, then
   fades. The run stops itself when the last cell dies.

   Rope: eight knots on a slack line across the cover. The line is simulated as
   44 coupled damped points: slow idle sway, a soft pointer spring that pulls
   the nearest points toward the cursor (tanh falloff, no rigid tracking),
   neighbour coupling so a pull travels as a wave, and natural damping. The
   rope only draws while the cover is on screen. Paused when the tab is
   hidden, skipped entirely under reduced motion or on coarse pointers.
   ========================================================================== */

type Cell = {
  born: number
  life: number
  color: string
  strength: number
}

type RopePoint = {
  off: number
  vel: number
}

const PALETTE = FLASH_ORDER.map((name) => FLASH[name])
const KNOT_COLORS = inventory.segments.rows.map(
  (segment) => FLASH[SEGMENT_COLORS[segment.id] ?? 'blue'],
)

const GRID = 22
const CELL_HOLD = 90
const CELL_LIFE = 640
const MAX_CELLS = 900

const ROPE_Y = 150
const ROPE_SAG = 26
const ROPE_POINTS = 44
const POINTER_REACH = 190
const POINTER_PULL = 62
const SPRING = 16
const DAMPING = 3.2
const COUPLING = 46
const IDLE_GAIN = 5

export default function PageFx() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (effectiveReduced()) return
    if (window.matchMedia('(pointer: coarse)').matches) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const html = document.documentElement
    let width = 0
    let height = 0
    let dpr = 1
    let cols = 0
    let rows = 0
    let raf = 0
    let running = false
    let lastTime = 0
    let clock = 0
    let lastX = Number.NaN
    let lastY = Number.NaN
    let pointerX = Number.NaN
    let pointerY = Number.NaN

    const cells = new Map<number, Cell>()
    const rope: RopePoint[] = Array.from({ length: ROPE_POINTS }, () => ({ off: 0, vel: 0 }))

    const margin = () => (width < 768 ? 20 : 30)

    const ropeStart = () => margin()
    const ropeEnd = () => Math.max(ropeStart() + 1, width - margin())

    const pointX = (index: number) =>
      ropeStart() + ((ropeEnd() - ropeStart()) * index) / Math.max(1, ROPE_POINTS - 1)

    const knotX = (index: number) => {
      const start = ropeStart()
      const usable = ropeEnd() - start
      return start + (usable * (index + 0.5)) / KNOT_COLORS.length
    }

    const restY = (x: number) => {
      const t = x / Math.max(1, width)
      return (
        ROPE_Y +
        Math.sin(Math.PI * t) * ROPE_SAG +
        Math.sin(clock * 0.55 + t * 2.7) * IDLE_GAIN +
        Math.cos(clock * 0.37 - t * 1.7) * (IDLE_GAIN * 0.55)
      )
    }

    const coverVisible = () => {
      const cover = document.getElementById('cover')
      if (!cover) return false
      const rect = cover.getBoundingClientRect()
      return rect.bottom > 120 && rect.top < height
    }

    const sizeCanvas = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(width / GRID)
      rows = Math.ceil(height / GRID)
      cells.clear()
    }

    const paintCell = (col: number, row: number, color: string, strength: number, now: number) => {
      if (col < 0 || row < 0 || col >= cols || row >= rows) return
      const key = row * cols + col
      if (cells.size >= MAX_CELLS && !cells.has(key)) {
        const oldest = cells.keys().next()
        if (!oldest.done) cells.delete(oldest.value)
      }
      cells.set(key, {
        born: now,
        life: CELL_LIFE * (0.85 + Math.random() * 0.35),
        color,
        strength,
      })
    }

    /** Light every grid cell between two pointer positions (no overlap). */
    const paintRun = (fromX: number, fromY: number, toX: number, toY: number, now: number) => {
      const c0 = Math.floor(fromX / GRID)
      const r0 = Math.floor(fromY / GRID)
      const c1 = Math.floor(toX / GRID)
      const r1 = Math.floor(toY / GRID)
      const steps = Math.max(1, Math.abs(c1 - c0), Math.abs(r1 - r0))
      const color = PALETTE[Math.floor(Math.random() * PALETTE.length)]
      const side = (c0 + r0) % 2 === 0 ? 1 : -1
      for (let step = 0; step <= steps; step += 1) {
        const c = Math.round(c0 + ((c1 - c0) * step) / steps)
        const r = Math.round(r0 + ((r1 - r0) * step) / steps)
        paintCell(c, r, color, 1, now)
        // A second, lighter cell on one side: a two-cell brush, editor feel.
        if (step % 2 === 0) paintCell(c, r + side, color, 0.42, now)
      }
    }

    const updateRope = (dt: number) => {
      const targets = new Map<number, number>()
      if (Number.isFinite(pointerX) && Number.isFinite(pointerY)) {
        for (let index = 0; index < ROPE_POINTS; index += 1) {
          const x = pointX(index)
          const dx = Math.abs(pointerX - x)
          if (dx >= POINTER_REACH) continue
          const fall = 1 - dx / POINTER_REACH
          const dy = pointerY - restY(x)
          if (Math.abs(dy) > 300) continue
          targets.set(index, Math.tanh(dy / 150) * POINTER_PULL * fall * fall)
        }
      }

      const next = rope.map((point) => ({ ...point }))
      for (let index = 0; index < ROPE_POINTS; index += 1) {
        const point = rope[index]
        const target = targets.get(index) ?? 0
        const left = rope[Math.max(0, index - 1)].off
        const right = rope[Math.min(ROPE_POINTS - 1, index + 1)].off
        const laplacian = left + right - 2 * point.off
        const accel =
          (target - point.off) * SPRING - point.vel * DAMPING + laplacian * COUPLING
        const vel = point.vel + accel * dt
        next[index] = { off: point.off + vel * dt, vel }
      }
      for (let index = 0; index < ROPE_POINTS; index += 1) rope[index] = next[index]
    }

    const drawRope = () => {
      const xs: number[] = []
      const ys: number[] = []
      for (let index = 0; index < ROPE_POINTS; index += 1) {
        const x = pointX(index)
        xs.push(x)
        ys.push(restY(x) + rope[index].off)
      }

      ctx.save()
      ctx.strokeStyle = 'rgb(14 14 14 / 0.5)'
      ctx.lineWidth = 1
      ctx.lineJoin = 'round'
      ctx.beginPath()
      ctx.moveTo(xs[0], ys[0])
      for (let index = 0; index < ROPE_POINTS - 1; index += 1) {
        const x0 = xs[Math.max(0, index - 1)]
        const y0 = ys[Math.max(0, index - 1)]
        const x1 = xs[index]
        const y1 = ys[index]
        const x2 = xs[index + 1]
        const y2 = ys[index + 1]
        const x3 = xs[Math.min(ROPE_POINTS - 1, index + 2)]
        const y3 = ys[Math.min(ROPE_POINTS - 1, index + 2)]
        ctx.bezierCurveTo(
          x1 + (x2 - x0) / 6,
          y1 + (y2 - y0) / 6,
          x2 - (x3 - x1) / 6,
          y2 - (y3 - y1) / 6,
          x2,
          y2,
        )
      }
      ctx.stroke()

      KNOT_COLORS.forEach((color, index) => {
        const x = knotX(index)
        const t = (x - xs[0]) / Math.max(1, xs[ROPE_POINTS - 1] - xs[0])
        const at = Math.max(0, Math.min(ROPE_POINTS - 1, t * (ROPE_POINTS - 1)))
        const low = Math.floor(at)
        const high = Math.min(ROPE_POINTS - 1, low + 1)
        const y = ys[low] + (ys[high] - ys[low]) * (at - low)
        const size = 8
        ctx.fillStyle = color
        ctx.fillRect(Math.round(x - size / 2), Math.round(y - size / 2), size, size)
      })
      ctx.restore()
    }

    const drawCells = (now: number) => {
      for (const [key, cell] of cells) {
        const age = now - cell.born
        if (age >= cell.life) {
          cells.delete(key)
          continue
        }
        const progress = Math.max(0, (age - CELL_HOLD) / (cell.life - CELL_HOLD))
        const alpha = cell.strength * (1 - progress) ** 1.7
        const col = key % cols
        const row = (key - col) / cols
        ctx.globalAlpha = alpha * 0.9
        ctx.fillStyle = cell.color
        ctx.fillRect(col * GRID, row * GRID, GRID, GRID)
      }
      ctx.globalAlpha = 1
    }

    const frame = (now: number) => {
      const dt = lastTime ? Math.min(1 / 30, (now - lastTime) / 1000) : 0
      lastTime = now
      clock += dt
      updateRope(dt)
      ctx.clearRect(0, 0, width, height)
      drawCells(now)
      const ropeOn = coverVisible()
      if (ropeOn) drawRope()
      if (ropeOn || cells.size > 0) {
        raf = requestAnimationFrame(frame)
      } else {
        running = false
        lastTime = 0
      }
    }

    const wake = () => {
      if (running || document.hidden) return
      running = true
      lastTime = 0
      raf = requestAnimationFrame(frame)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const now = performance.now()
      pointerX = event.clientX
      pointerY = event.clientY
      if (Number.isFinite(lastX)) {
        const dx = pointerX - lastX
        const dy = pointerY - lastY
        if (dx * dx + dy * dy > 4) {
          paintRun(lastX, lastY, pointerX, pointerY, now)
          lastX = pointerX
          lastY = pointerY
        }
      } else {
        paintRun(pointerX, pointerY, pointerX, pointerY, now)
        lastX = pointerX
        lastY = pointerY
      }
      wake()
    }

    const onLeave = () => {
      pointerX = Number.NaN
      pointerY = Number.NaN
      lastX = Number.NaN
      lastY = Number.NaN
    }

    const onScroll = () => {
      // The frame loop stops by itself when the cover leaves; this makes the
      // last static frame correct if no trail is alive.
      if (!running && coverVisible()) wake()
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        running = false
      } else if (coverVisible() || cells.size > 0) {
        wake()
      }
    }

    const onResize = () => {
      sizeCanvas()
      if (coverVisible()) wake()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    html.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)

    sizeCanvas()
    wake()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      html.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className="fx" aria-hidden="true" />
}
