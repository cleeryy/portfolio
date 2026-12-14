import { useEffect, useRef } from 'react'
import { effectiveReduced } from '../lib/motion'
import { FLASH, FLASH_ORDER, SEGMENT_COLORS } from '../lib/palette'
import { inventory } from '../content/inventory'
import './fx.css'

/* ============================================================================
   PageFx — 2D pixel trail + 8-knot segment rope (REF-V14 §2.2 / §4.1)
   ----------------------------------------------------------------------------
   One fixed canvas, z0 behind the paper chapters. DPR ≤ 2. Paused when the
   tab is hidden, under reduced motion or on coarse pointers. The rope shows
   only while the cover is in view; its 8 knots wear the 8 segment colours.
   ========================================================================== */

type Particle = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  age: number
  life: number
}

const PALETTE = FLASH_ORDER.map((name) => FLASH[name])
const KNOT_COLORS = inventory.segments.rows.map(
  (segment) => FLASH[SEGMENT_COLORS[segment.id] ?? 'blue'],
)
const ROPE_Y = 152
const KNOT_REACH = 150
const MAX_PARTICLES = 70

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
    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = 1
    let raf = 0
    let running = false
    let lastTime = 0
    let lastX = 0
    let lastY = 0

    const knots = inventory.segments.rows.map(() => ({
      offset: 0,
      vel: 0,
      x: 0,
    }))
    const particles: Particle[] = []

    const coverVisible = () => {
      const cover = document.getElementById('cover')
      if (!cover) return false
      const rect = cover.getBoundingClientRect()
      return rect.bottom > 120 && rect.top < window.innerHeight
    }

    const knotX = (index: number, count: number) => {
      const margin = width < 768 ? 20 : 30
      const usable = width - margin * 2
      return margin + (usable * (index + 0.5)) / count
    }

    const layoutKnots = () => {
      knots.forEach((knot, index) => {
        knot.x = knotX(index, knots.length)
      })
    }

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      layoutKnots()
      drawFrame(0)
    }

    const ropeYAt = (x: number) => {
      const t = x / Math.max(1, width)
      let y = ROPE_Y + Math.sin(Math.PI * t) * 10
      // Bell-shaped influence from each knot offset.
      for (let i = 0; i < knots.length; i += 1) {
        const knot = knots[i]
        const spacing = width / Math.max(1, knots.length)
        const d = (x - knot.x) / (spacing * 0.7)
        y += knot.offset * Math.exp(-d * d * 2)
      }
      return y
    }

    const drawRope = () => {
      if (!coverVisible()) return
      ctx.save()
      ctx.strokeStyle = 'rgb(14 14 14 / 0.55)'
      ctx.lineWidth = 1
      ctx.beginPath()
      const steps = 64
      for (let i = 0; i <= steps; i += 1) {
        const x = (width * i) / steps
        const y = ropeYAt(x)
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()

      knots.forEach((knot, index) => {
        const y = ropeYAt(knot.x)
        const size = 8
        ctx.fillStyle = KNOT_COLORS[index % KNOT_COLORS.length]
        ctx.fillRect(Math.round(knot.x - size / 2), Math.round(y - size / 2), size, size)
      })
      ctx.restore()
    }

    const drawParticles = () => {
      for (const particle of particles) {
        const progress = particle.age / particle.life
        const alpha = progress >= 1 ? 0 : 1 - progress ** 2
        const size = particle.size * (1 - progress * 0.35)
        ctx.globalAlpha = Math.max(0, alpha)
        ctx.fillStyle = particle.color
        ctx.fillRect(
          Math.round(particle.x - size / 2),
          Math.round(particle.y - size / 2),
          Math.round(size),
          Math.round(size),
        )
      }
      ctx.globalAlpha = 1
    }

    const drawFrame = (dt: number) => {
      ctx.clearRect(0, 0, width, height)
      if (dt > 0) {
        // Rope springs back after pointer pressure.
        for (const knot of knots) {
          const accel = -18 * knot.offset - 5.2 * knot.vel
          knot.vel += accel * dt
          knot.offset += knot.vel * dt
          if (Math.abs(knot.offset) < 0.02 && Math.abs(knot.vel) < 0.02) {
            knot.offset = 0
            knot.vel = 0
          }
        }
        for (let i = particles.length - 1; i >= 0; i -= 1) {
          const particle = particles[i]
          particle.age += dt
          if (particle.age >= particle.life) {
            particles.splice(i, 1)
            continue
          }
          particle.x += particle.vx * dt
          particle.y += particle.vy * dt
          particle.vx *= 0.96
          particle.vy *= 0.96
        }
      }
      drawRope()
      drawParticles()
    }

    const ropeAtRest = () =>
      knots.every((knot) => knot.offset === 0 && knot.vel === 0)

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0
      lastTime = now
      drawFrame(dt)
      if (particles.length > 0 || !ropeAtRest()) {
        raf = requestAnimationFrame(tick)
      } else {
        running = false
        lastTime = 0
      }
    }

    const wake = () => {
      if (running || document.hidden) return
      running = true
      raf = requestAnimationFrame(tick)
    }

    const spawn = (x: number, y: number) => {
      if (particles.length >= MAX_PARTICLES) particles.shift()
      const size = 4.5 + Math.random() * 3
      particles.push({
        x: x + (Math.random() - 0.5) * 6,
        y: y + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * 32,
        vy: (Math.random() - 0.5) * 32,
        size,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        age: 0,
        life: 0.5 + Math.random() * 0.45,
      })
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      const { clientX: x, clientY: y } = event
      const moved = Math.hypot(x - lastX, y - lastY)
      if (moved > 2.5) {
        spawn(x, y)
        lastX = x
        lastY = y
      }
      if (!ropeAtRest() || coverVisible()) {
        const ropeLocalY = ROPE_Y
        for (const knot of knots) {
          const dx = x - knot.x
          const dy = y - (ropeLocalY + knot.offset)
          const dist = Math.hypot(dx, dy)
          if (dist >= KNOT_REACH) continue
          const push = (1 - dist / KNOT_REACH) * (dy >= 0 ? 1 : -1) * 2.6
          knot.vel += push
        }
      }
      wake()
    }

    const onPointerLeave = () => {
      /* no persistent state: the trail decays on its own */
    }

    const onScroll = () => {
      // Static redraw so the rope disappears when the cover leaves view.
      if (!running) drawFrame(0)
    }

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
        running = false
      } else {
        drawFrame(0)
      }
    }

    const onResize = () => {
      resize()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    html.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibility)

    resize()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onPointerMove)
      html.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className="fx" aria-hidden="true" />
}
