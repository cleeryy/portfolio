import { useLang } from '../../lib/i18n'
import { pad2 } from '../../lib/format'
import type { Project } from '../../content/inventory'
import { site } from '../../content/site'
import ProjectSeal from '../../ui/ProjectSeal'
import Arrow from '../../ui/Arrow'

type PlateProps = {
  project: Project
  index: number
  onActivate: (slug: string | null) => void
}

/**
 * One of the four plates: reference, name, claim, 72px seal, proof line,
 * stack (max 3), status, license, release, repository link. No card, no
 * floating box — the 2×2 grid separates plates with rules.
 */
export default function Plate({ project, index, onActivate }: PlateProps) {
  const { pick } = useLang()
  const labels = site.work.projectLabels
  const release = project.release

  return (
    <article
      className="plate"
      data-plate={project.slug}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') onActivate(project.slug)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') onActivate(null)
      }}
      onFocusCapture={() => onActivate(project.slug)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onActivate(null)
      }}
    >
      <div className="plate__top">
        <p className="plate__ref label">{`P.${pad2(index + 1)} · ${project.year}`}</p>
        <ProjectSeal slug={project.slug} size={72} className="plate__seal" />
      </div>

      <h3 className="plate__name">{project.name}</h3>
      <p className="plate__claim">{pick(project.claim)}</p>

      <p className="plate__proof">
        <span className="label plate__proof-label">{pick(labels.proof)}</span>
        <span className="plate__proof-text">{pick(project.proofLine)}</span>
      </p>

      <dl className="plate__meta">
        <div className="plate__meta-row">
          <dt className="label">{pick(labels.stack)}</dt>
          <dd className="mono">{project.stack.join(', ')}</dd>
        </div>
        <div className="plate__meta-row">
          <dt className="label">{pick(labels.status)}</dt>
          <dd className="mono">{pick(project.status)}</dd>
        </div>
        <div className="plate__meta-row">
          <dt className="label">{pick(labels.license)}</dt>
          <dd className="mono">{pick(project.license)}</dd>
        </div>
        {release ? (
          <div className="plate__meta-row">
            <dt className="label">{pick(labels.release)}</dt>
            <dd className="mono">
              {`${release.version} · ${release.date} · ${release.commits} ${pick(labels.commits)}`}
            </dd>
          </div>
        ) : null}
      </dl>

      <a
        className="rect-btn rect-btn--outline rect-btn--sm plate__repo"
        href={project.href}
        target="_blank"
        rel="noreferrer"
      >
        <span>{pick(labels.repo)}</span>
        <Arrow />
      </a>
    </article>
  )
}
