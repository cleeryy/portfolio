import type { CSSProperties } from 'react'

type ScrambleTextProps = {
  text: string
  offset?: number
  className?: string
  /** Run the symbol/colour intro on load (only on titles and numbers). */
  intro?: boolean
}

/**
 * Visual per-character text for scramble bursts. Always decorative: wrap it
 * in an aria-hidden span and keep the real text on the parent heading/label.
 */
export default function ScrambleText({ text, offset = 0, className, intro = false }: ScrambleTextProps) {
  return (
    <span
      className={className ? `scramble ${className}` : 'scramble'}
      data-scramble=""
      {...(intro ? { 'data-scramble-intro': '' } : {})}
      aria-hidden="true"
    >
      {Array.from(text).map((char, index) => (
        <span
          className="scramble__char"
          key={index}
          style={{ '--i': offset + index } as CSSProperties}
        >
          {char}
        </span>
      ))}
    </span>
  )
}
