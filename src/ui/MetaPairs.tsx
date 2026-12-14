import type { ReactNode } from 'react'
import Reveal from './Reveal'

type MetaPair = {
  label: ReactNode
  value: ReactNode
}

type MetaPairsProps = {
  items: MetaPair[]
  className?: string
  /** Delay of the first pair in seconds; pairs then step by revealStep. */
  revealFrom?: number
  revealStep?: number
}

/** Definition-list pairs (dt/dd) in the reference's two-column meta grid. */
export default function MetaPairs({ items, className, revealFrom, revealStep = 0.045 }: MetaPairsProps) {
  const animate = revealFrom !== undefined
  return (
    <dl className={className ? `meta-pairs ${className}` : 'meta-pairs'}>
      {items.map((item, index) => {
        const delay = animate ? (revealFrom ?? 0) + index * revealStep : undefined
        return (
          <div className="meta-pairs__row" key={typeof item.label === 'string' ? item.label : index}>
            <dt>
              {animate ? (
                <Reveal delay={delay}>
                  <span>{item.label}</span>
                </Reveal>
              ) : (
                item.label
              )}
            </dt>
            <dd>
              {animate ? (
                <Reveal delay={delay}>
                  <span>{item.value}</span>
                </Reveal>
              ) : (
                item.value
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}
