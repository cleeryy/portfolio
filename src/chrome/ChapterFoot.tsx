import { chapterRef, chapters } from '../lib/chapters'
import type { ChapterId } from '../lib/chapters'
import { ui } from '../ui/copy'
import { useLang } from '../lib/i18n'

const YEAR = 2026

type ChapterFootProps = {
  chapter: ChapterId
  credit?: boolean
  note?: string
}

/** Footer line: © year (+ credit) left, `02 / 08` right. */
export default function ChapterFoot({ chapter, credit = false, note }: ChapterFootProps) {
  const { pick } = useLang()
  return (
    <footer className="chapter-foot">
      <span>
        © {YEAR}
        {credit ? ` — ${pick(ui.credit)}` : ''}
      </span>
      {note ? <span>{note}</span> : null}
      <span>{`${chapterRef(chapter)} / ${String(chapters.length).padStart(2, '0')}`}</span>
    </footer>
  )
}
