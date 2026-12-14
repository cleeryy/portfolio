import type { CSSProperties, ReactNode } from 'react'

type RevealProps = {
  children: ReactNode
  /** Delay in seconds for the transform transition. */
  delay?: number
  className?: string
  block?: boolean
  /** Use a div when the revealed child is block-level (p, div, ul…). */
  as?: 'span' | 'div'
}

/** Line mask reveal driven by the chapter's `is-arrived` class. */
export default function Reveal({
  children,
  delay = 0,
  className,
  block = false,
  as = 'span',
}: RevealProps) {
  const Tag = as
  const classes = ['reveal', block ? 'reveal--block' : '', className ?? ''].filter(Boolean).join(' ')
  return (
    <Tag className={classes}>
      <span className="reveal__in" style={{ '--d': `${delay}s` } as CSSProperties}>
        {children}
      </span>
    </Tag>
  )
}
