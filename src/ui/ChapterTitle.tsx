import Reveal from './Reveal'
import ScrambleText from './ScrambleText'

type ChapterTitleProps = {
  id: string
  text: string
  delay?: number
}

/**
 * The chapter H2: one real accessible name (`aria-label`), one visual copy
 * rising out of a line mask, and scramble bursts on hover.
 */
export default function ChapterTitle({ id, text, delay = 0.06 }: ChapterTitleProps) {
  return (
    <h2 id={id} className="chapter__title" aria-label={text}>
      <Reveal block delay={delay}>
        <ScrambleText text={text} />
      </Reveal>
    </h2>
  )
}
