import { useLang } from '../../lib/i18n'
import type { AnnexEntry } from '../../content/inventory'
import { site } from '../../content/site'

type RepoAnnexProps = {
  rows: AnnexEntry[]
  activeSlug: string | null
}

/**
 * The annex: all 20 repositories, two columns, 13px mono, dotted leaders and
 * a solid dot on the four plated ones. Hovering or focusing a plate turns its
 * line to ink and drops the other 19 to 40 %; on a phone everything is
 * printed and the state is only a bonus.
 */
export default function RepoAnnex({ rows, activeSlug }: RepoAnnexProps) {
  const { pick } = useLang()
  const copy = site.work.annex

  return (
    <section className="annex" aria-labelledby="annex-title" data-reveal-block="">
      <div className="annex__inner">
        <header className="annex__head">
          <p className="annex__title label" id="annex-title">
            {pick(copy.title)}
          </p>
          <div className="annex__meta">
            <p className="label">{pick(copy.note)}</p>
            <p className="annex__legend label">
              <span aria-hidden="true">●</span> {pick(copy.featuredLabel)}
            </p>
          </div>
        </header>

        <ul className="annex__list" data-active={activeSlug ? 'true' : undefined}>
          {rows.map((entry) => (
            <li
              className="annex__item"
              key={entry.name}
              data-featured={entry.featured ? 'true' : undefined}
              data-match={activeSlug === entry.name ? 'true' : undefined}
            >
              <div className="annex__line">
                <span className="annex__mark" aria-hidden="true">
                  {entry.featured ? '●' : ''}
                </span>
                <span className="annex__name">{entry.name}</span>
                <span className="leader" aria-hidden="true" />
                <span className="annex__year">{entry.year}</span>
              </div>
              <p className="annex__claim">{pick(entry.claim)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
