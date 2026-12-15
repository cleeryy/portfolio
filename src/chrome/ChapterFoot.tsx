import { chapterRef, chapters } from '../lib/chapters'
import type { ChapterId } from '../lib/chapters'
import { ui } from '../ui/copy'
import { useLang } from '../lib/i18n'
import LegalLinks from '../ui/LegalLinks'

const YEAR = 2026

type ChapterFootProps = {
  chapter: ChapterId
  credit?: boolean
  note?: string
  /** Legal links live in the site footer (contact) only, not after every chapter. */
  legal?: boolean
}

/** Footer line: © year (+ credit) left, `02 / 08` right. */
export default function ChapterFoot({ chapter, credit = false, note, legal = false }: ChapterFootProps) {
  const { pick } = useLang()
  return (
    <footer className="chapter-foot">
      <div className="chapter-foot__meta">
        <span className="chapter-foot__copy">
          © {YEAR}
          {credit ? ` · ${pick(ui.credit)}` : ''}
        </span>
        {note ? <span className="chapter-foot__copy">{note}</span> : null}
        {legal ? <LegalLinks /> : null}
      </div>
      <span className="chapter-foot__index">
        {`${chapterRef(chapter)} / ${String(chapters.length).padStart(2, '0')}`}
      </span>
    </footer>
  )
}
