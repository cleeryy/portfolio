import type { ReactNode } from 'react'
import './ui.css'

type SplitTag = 'h1' | 'h2' | 'h3' | 'p' | 'span'

type SplitTextProps = {
  /** The complete string. It is never broken for assistive tech. */
  text: string
  /** The semantic element to render. Headings keep their own level. */
  as?: SplitTag
  className?: string
  /** Anchor target, for the `aria-labelledby` a section points at this heading. */
  id?: string
  /** Wrap each word in a clipping box so it can rise from behind a mask. */
  mask?: boolean
}

/**
 * Word-level split for display type.
 *
 * Accessibility contract:
 * - The full string stays in the accessibility tree. Headings carry it as
 *   `aria-label` (a heading's name may come from the author), everything else
 *   carries it as a visually hidden text node.
 * - Every decorative fragment is `aria-hidden`, so the split is invisible to
 *   assistive tech and to text search: one clean sentence, not seven spans.
 * - Nothing is hidden by CSS. The words are laid out at full opacity in the
 *   stylesheet; only GSAP (the chapter rig, or the cover intro) moves them.
 */
export default function SplitText({
  text,
  as = 'span',
  className,
  id,
  mask = true,
}: SplitTextProps) {
  const words = text.split(/\s+/).filter(Boolean)
  const units: ReactNode[] = []

  words.forEach((word, index) => {
    const inner = (
      <span className="split__i" data-split-unit="" key={`i${index}`}>
        {word}
      </span>
    )

    units.push(
      mask ? (
        <span className="split__w" aria-hidden="true" key={`w${index}`}>
          {inner}
        </span>
      ) : (
        inner
      ),
    )

    if (index < words.length - 1) units.push(' ')
  })

  const Tag = as
  const named = as === 'h1' || as === 'h2' || as === 'h3'

  return (
    <Tag
      className={className ? `split ${className}` : 'split'}
      data-split=""
      id={id}
      {...(named ? { 'aria-label': text } : {})}
    >
      {named ? null : <span className="sr-only">{text}</span>}
      {units}
    </Tag>
  )
}
