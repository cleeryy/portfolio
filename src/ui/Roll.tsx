import type { CSSProperties } from 'react'

type RollProps = {
  value: string | number
  className?: string
}

/**
 * Rolling digits: each digit is a vertical reel of 0–9 moved with a bounce
 * transition. Visual only (`aria-hidden`): the caller prints the live value
 * in an accessible node.
 */
export default function Roll({ value, className }: RollProps) {
  const text = String(value)
  return (
    <span className={className ? `roll ${className}` : 'roll'} aria-hidden="true">
      {Array.from(text).map((char, index) => {
        if (!/[0-9]/.test(char)) {
          return (
            <span className="roll__static" key={`s${index}`}>
              {char}
            </span>
          )
        }
        const digit = Number(char)
        return (
          <span className="roll__cell" key={`d${index}`}>
            <span className="roll__reel" style={{ '--d': digit } as CSSProperties}>
              {Array.from({ length: 10 }, (_, n) => (
                <span className="roll__digit" key={n}>
                  {n}
                </span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}
