import { chapterRef, chapters } from '../lib/chapters'
import type { ChapterId } from '../lib/chapters'
import { ui } from '../ui/copy'
import { useLang } from '../lib/i18n'
import SourceLine from './SourceLine'

const YEAR = 2026

type ChapterFootProps = {
  chapter: ChapterId
  source?: string
  credit?: boolean
  note?: string
}

/** Footer line: © year (+ credit) left, source or `02 / 07` right. */
export default function ChapterFoot({ chapter, source, credit = false, note }: ChapterFootProps) {
  const { pick } = useLang()
  return (
    <footer className="chapter-foot">
      <span>
        © {YEAR}
        {credit ? ` — ${pick(ui.credit)}` : ''}
      </span>
      {note ? <span>{note}</span> : null}
      {source ? <SourceLine text={source} /> : <span>{`${chapterRef(chapter)} / ${String(chapters.length).padStart(2, '0')}`}</span>}
    </footer>
  )
}
