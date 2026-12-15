import { useEffect, useRef } from 'react'
import { effectiveReduced } from '../lib/motion'
import { FLASH, FLASH_ORDER } from '../lib/palette'
import './fx.css'

/* ============================================================================
   PageFx — grid pixel trail (v15)
   ----------------------------------------------------------------------------
   One fixed 2D canvas behind the paper chapters, DPR ≤ 2, one ticker.

   Trail: a pixel-editor grid (22px cells). The pointer lights the cells it
   crosses (a continuous run between two moves, never overlapping), plus a
   thin neighbour pass; each cell keeps its own colour and lifetime, then
   fades. The run stops itself when the last cell dies.

   Paused when the tab is hidden, skipped entirely under reduced motion or on
   coarse pointers. The cover rope was removed in v15.1.
   ========================================================================== */

type Cell = {
  born: number
  life: number
  color: string
  strength: number
}

const PALETTE = FLASH_ORDER.map((name) => FLASH[name])

const GRID = 22
const CELL_HOLD = 90
const CELL_LIFE = 640
const MAX_CELLS = 900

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
    let lastX = Number.NaN
    let lastY = Number.NaN

    const cells = new Map<number, Cell>()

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
      lastTime = now
      ctx.clearRect(0, 0, width, height)
      drawCells(now)
      if (cells.size > 0) {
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
      const x = event.clientX
      const y = event.clientY
      if (Number.isFinite(lastX)) {
        const dx = x - lastX
        const dy = y - lastY
        if (dx * dx + dy * dy > 4) {
          paintRun(lastX, lastY, x, y, now)
          lastX = x
          lastY = y
        }
      } else {
        paintRun(x, y, x, y, now)
        lastX = x
        lastY = y
      }
      wake()
    }

    const onLeave = () => {
      lastX = Number.NaN
      lastY = Number.NaN
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        running = false
      } else if (cells.size > 0) {
        wake()
      }
    }

    const onResize = () => {
      sizeCanvas()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    html.addEventListener('pointerleave', onLeave)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)

    sizeCanvas()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      html.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className="fx" aria-hidden="true" />
}
