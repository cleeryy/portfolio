import type { Bi } from './i18n'
import { site } from '../content/site'
import type { ChapterId } from '../content/site'

export type { ChapterId }

export type ChapterDef = {
  id: ChapterId
  label: Bi
  titleId: string
}

/** The seven chapters, in reading order — sourced from site.ts. */
export const chapters: ChapterDef[] = site.chapters.map((chapter) => ({
  id: chapter.id,
  label: chapter.label,
  titleId: `${chapter.id}-title`,
}))

export const chapterIds: ChapterId[] = chapters.map((chapter) => chapter.id)

/** A margin reference: `01` … `07`. */
export function chapterRef(id: ChapterId): string {
  const index = chapters.findIndex((chapter) => chapter.id === id)
  return String(Math.max(0, index) + 1).padStart(2, '0')
}

export function chapterDef(id: ChapterId): ChapterDef {
  return chapters.find((chapter) => chapter.id === id) ?? chapters[0]
}
