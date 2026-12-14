import type { Bi } from './i18n'
import { site } from '../content/site'

export type ChapterId = 'cover' | 'network' | 'security' | 'work' | 'contact'

export type ChapterDef = {
  id: ChapterId
  label: Bi
  titleId: string
}

/** The five chapters, in reading order — the sheet's one navigation table. */
export const chapters: ChapterDef[] = [
  { id: 'cover', label: { en: 'cover', fr: 'couverture' }, titleId: 'cover-title' },
  { id: 'network', label: site.network.title, titleId: 'network-title' },
  { id: 'security', label: site.security.title, titleId: 'security-title' },
  { id: 'work', label: site.work.title, titleId: 'work-title' },
  { id: 'contact', label: site.contact.title, titleId: 'contact-title' },
]

export const chapterIds: ChapterId[] = chapters.map((chapter) => chapter.id)

/** A margin reference: `01` … `05`. A coordinate, not a display title. */
export function chapterRef(id: ChapterId): string {
  const index = chapters.findIndex((chapter) => chapter.id === id)
  return String(Math.max(0, index) + 1).padStart(2, '0')
}

/** The chapter whose section currently owns the reading line. */
export function chapterBySectionId(id: string): ChapterDef | undefined {
  return chapters.find((chapter) => chapter.id === id)
}
