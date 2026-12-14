import { useEffect, useRef, useState } from 'react'
import type { AnchorHTMLAttributes } from 'react'
import { gsap } from 'gsap'
import { effectiveReduced, subscribeMotion } from '../lib/motion'
import './rollover.css'

/* ============================================================================
   Rollover — the character rollover for text links
   ----------------------------------------------------------------------------
   Reserved for text links: the bar, the contact ledger, back to top. A plate is
   not a roll: it moves 2 px and answers at once.

   - One paused timeline per label; its progress is written from an integrated
     hover ratio while the label is moving, and the ticker callback removes
     itself when every label rests.
   - The accessible name is the whole label; the rolling copies are decoration.
   - Below 901 px, on a coarse pointer, or under reduced motion there is no
     split at all: plain text with the host's own hairline underline.
   ========================================================================== */

type Motion = {
  timeline: gsap.core.Timeline
  ratio: number
  goal: number
}

const moving = new Set<Motion>()

const RATE = 2

let driving = false

const tick = (_time: number, deltaMs: number) => {
  const dt = Math.min(deltaMs, 64) / 1000
  const step = RATE * dt

  for (const motion of moving) {
    const { goal } = motion
    if (motion.ratio < goal) motion.ratio = Math.min(goal, motion.ratio + step)
    else if (motion.ratio > goal) motion.ratio = Math.max(goal, motion.ratio - step)
    motion.timeline.progress(motion.ratio)
    if (motion.ratio === goal) moving.delete(motion)
  }

  if (moving.size === 0 && driving) {
    gsap.ticker.remove(tick)
    driving = false
  }
}

function drive(motion: Motion) {
  moving.add(motion)
  if (driving) return
  driving = true
  gsap.ticker.add(tick)
}

const FINE = '(hover: hover) and (pointer: fine)'
const WIDE = '(min-width: 901px)'

function canRoll(): boolean {
  return window.matchMedia(FINE).matches && window.matchMedia(WIDE).matches && !effectiveReduced()
}

function useSplit(): boolean {
  const [split, setSplit] = useState<boolean>(canRoll)

  useEffect(() => {
    const queries = [FINE, WIDE].map((query) => window.matchMedia(query))
    const update = () => setSplit(canRoll())
    for (const query of queries) query.addEventListener('change', update)
    const release = subscribeMotion(update)
    update()
    return () => {
      for (const query of queries) query.removeEventListener('change', update)
      release()
    }
  }, [])

  return split
}

type RolloverLabelProps = {
  text: string
  className?: string
}

export function RolloverLabel({ text, className }: RolloverLabelProps) {
  const split = useSplit()
  const rootRef = useRef<HTMLSpanElement | null>(null)
  const chars = Array.from(text)

  useEffect(() => {
    const root = rootRef.current
    const host = root?.closest<HTMLElement>('a, button')
    if (!root || !host) return

    host.dataset.roll = split ? 'chars' : 'plain'
    const release = () => {
      delete host.dataset.roll
    }

    if (!split) return release

    const stacks = root.querySelectorAll<HTMLElement>('[data-roll-stack]')
    if (stacks.length === 0) return release

    const timeline = gsap.timeline({ paused: true }).to(stacks, {
      yPercent: -100,
      duration: 0.5,
      ease: 'power2.inOut',
      stagger: 0.05,
    })

    const motion: Motion = { timeline, ratio: 0, goal: 0 }
    let hovered = false
    let focused = false

    const sync = () => {
      motion.goal = hovered || focused ? 1 : 0
      drive(motion)
    }

    const onEnter = () => {
      hovered = true
      sync()
    }
    const onLeave = () => {
      hovered = false
      sync()
    }
    const onFocus = () => {
      focused = true
      sync()
    }
    const onBlur = () => {
      focused = false
      sync()
    }

    host.addEventListener('pointerenter', onEnter)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('focus', onFocus)
    host.addEventListener('blur', onBlur)

    return () => {
      host.removeEventListener('pointerenter', onEnter)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('focus', onFocus)
      host.removeEventListener('blur', onBlur)
      moving.delete(motion)
      timeline.progress(0)
      timeline.kill()
      release()
    }
  }, [split, text])

  return (
    <span className={className ? `roll ${className}` : 'roll'} ref={rootRef}>
      {split ? (
        <>
          <span className="sr-only">{text}</span>
          <span className="roll__line" aria-hidden="true">
            {chars.map((char, index) => (
              <span className="roll__ch" key={index}>
                <span className="roll__stack" data-roll-stack="">
                  <span className="roll__g">{char === ' ' ? '\u00a0' : char}</span>
                  <span className="roll__g roll__g--b">{char === ' ' ? '\u00a0' : char}</span>
                </span>
              </span>
            ))}
          </span>
        </>
      ) : (
        text
      )}
    </span>
  )
}

type RolloverLinkProps = {
  href: string
  text: string
  className?: string
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children' | 'className'>

export default function RolloverLink({ href, text, className, ...rest }: RolloverLinkProps) {
  return (
    <a
      {...rest}
      className={className ? `roll-link ${className}` : 'roll-link'}
      href={href}
    >
      <RolloverLabel text={text} />
    </a>
  )
}
