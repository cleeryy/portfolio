import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import type { AnnexEntry } from '../../content/inventory'
import { site } from '../../content/site'
import { FLASH, PROJECT_COLORS } from '../../lib/palette'
import './work.css'

type RepoAnnexProps = {
  rows: AnnexEntry[]
  /** Slug currently highlighted by the plate tabs (hover/focus or active). */
  matchSlug: string
}

/**
 * The annex: 20 repositories, two columns, one line each. The four plated
 * repositories wear their project's coloured square; the line matching the
 * current plate is lit.
 */
export default function RepoAnnex({ rows, matchSlug }: RepoAnnexProps) {
  const { pick } = useLang()
  const meta = site.work.annex

  return (
    <section className="annex" aria-labelledby="annex-title">
      <header className="annex__head">
        <h3 className="annex__title" id="annex-title">
          <span aria-hidden="true">(</span>
          {pick(meta.title)}
          <span aria-hidden="true">)</span>
        </h3>
        <p className="annex__note label">{pick(meta.note)}</p>
        <p className="annex__legend label">
          <span className="icon-square annex__legend-sq" aria-hidden="true" />
          {pick(meta.featuredLabel)}
        </p>
      </header>

      <ul className="annex__list">
        {rows.map((row) => {
          const featured = Boolean(row.featured)
          const match = featured && row.name === matchSlug
          const accent = FLASH[PROJECT_COLORS[row.name] ?? 'blue']
          return (
            <li
              className="annex__item"
              key={row.name}
              data-featured={featured ? 'true' : undefined}
              data-match={match ? 'true' : undefined}
              style={{ '--glyph': accent } as CSSProperties}
            >
              <div className="annex__line">
                <span className="annex__name">{row.name}</span>
                {featured ? <span className="annex__sq" aria-hidden="true" /> : null}
                <span className="annex__year serif">{row.year}</span>
              </div>
              <p className="annex__claim">{pick(row.claim)}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
