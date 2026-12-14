import { useCallback, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { FLASH, PROJECT_COLORS, flashAt } from '../../lib/palette'
import { effectiveReduced } from '../../lib/motion'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import MetaPairs from '../../ui/MetaPairs'
import RuleLink from '../../ui/RuleLink'
import ProjectSeal from '../../ui/ProjectSeal'
import ChapterFoot from '../../chrome/ChapterFoot'
import RepoAnnex from './RepoAnnex'
import './work.css'

/* ============================================================================
   Work — chapter 06: four plates as ARIA tabs + the 20-repo annex
   ----------------------------------------------------------------------------
   Desktop: 330×420 ProjectSeal cover with per-project accent, 4-row tab index
   beside it, tab panel with claim, proof, what-I-built, meta pairs and a repo
   rule-link. Mobile: the tablist becomes a horizontal snap deck of the four
   covers. Annex: 20 repos, 2 columns, plate↔annex correspondence.
   ========================================================================== */

const PROJECTS = site.work.projects
const LABELS = site.work.projectLabels
const ANNEX_ROWS = inventory.annex.rows

const pad = (value: number) => String(value).padStart(2, '0')

export default function Work() {
  const { pick } = useLang()
  const [active, setActive] = useState(0)
  const [hoverSlug, setHoverSlug] = useState<string | null>(null)
  const tabsRef = useRef<HTMLDivElement | null>(null)
  const scrollRaf = useRef(0)

  const activeProject = PROJECTS[active] ?? PROJECTS[0]
  const activeAccent = FLASH[PROJECT_COLORS[activeProject.slug] ?? flashAt(active)]
  const matchSlug = hoverSlug ?? activeProject.slug
  const titleLabel = pick(site.work.title)

  const focusTab = useCallback((index: number) => {
    const project = PROJECTS[index]
    if (!project) return
    const el = document.getElementById(`work-tab-${project.slug}`)
    el?.focus()
    if (window.matchMedia('(max-width: 767px)').matches) {
      el?.scrollIntoView({
        inline: 'start',
        block: 'nearest',
        behavior: effectiveReduced() ? 'auto' : 'smooth',
      })
    }
  }, [])

  const activate = (index: number, moveFocus = false) => {
    const next = (index + PROJECTS.length) % PROJECTS.length
    setActive(next)
    if (moveFocus) requestAnimationFrame(() => focusTab(next))
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = index + 1
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = PROJECTS.length - 1
    if (next === null) return
    event.preventDefault()
    activate(next, true)
  }

  const onTabsScroll = () => {
    if (!window.matchMedia('(max-width: 767px)').matches) return
    if (scrollRaf.current) return
    scrollRaf.current = requestAnimationFrame(() => {
      scrollRaf.current = 0
      const el = tabsRef.current
      if (!el) return
      const children = Array.from(el.children) as HTMLElement[]
      let best = 0
      let bestDist = Number.POSITIVE_INFINITY
      children.forEach((child, index) => {
        const dist = Math.abs(child.offsetLeft - el.scrollLeft)
        if (dist < bestDist) {
          bestDist = dist
          best = index
        }
      })
      setActive((prev) => (prev === best ? prev : best))
    })
  }

  return (
    <section className="chapter work" id="work" aria-labelledby="work-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label"><span aria-hidden="true">(</span>
            {titleLabel}
            <span aria-hidden="true">)</span></Reveal>
        <ChapterTitle id="work-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead"><p data-color-scramble>{pick(site.work.lead)}</p></Reveal>
      </div>

      <div className="work__stage">
        <div className="work__cover-col">
          <Reveal as="div" block delay={0.16}>
            <p className="work__counter label">
              ({pad(active + 1)} / {pad(PROJECTS.length)})
            </p>
          </Reveal>
          <div
            className="work__cover"
            key={activeProject.slug}
            aria-hidden="true"
            style={{ '--accent': activeAccent } as CSSProperties}
          >
            <span className="work__seal">
              <ProjectSeal slug={activeProject.slug} size={240} />
            </span>
            <span className="work__cover-meta label">
              {activeProject.year}
              {activeProject.release ? ` · ${activeProject.release.version}` : ''}
            </span>
          </div>
        </div>

        <div className="work__main-col">
          <div
            className="work__tabs"
            role="tablist"
            aria-label={titleLabel}
            ref={tabsRef}
            onScroll={onTabsScroll}
          >
            {PROJECTS.map((project, index) => {
              const selected = index === active
              const accent = FLASH[PROJECT_COLORS[project.slug] ?? flashAt(index)]
              return (
                <button
                  key={project.slug}
                  id={`work-tab-${project.slug}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`work-panel-${project.slug}`}
                  tabIndex={selected ? 0 : -1}
                  className={selected ? 'work-tab is-active' : 'work-tab'}
                  data-press=""
                  style={{ '--i': index, '--glyph': accent } as CSSProperties}
                  onClick={() => activate(index)}
                  onKeyDown={(event) => onTabKeyDown(event, index)}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'touch') setHoverSlug(project.slug)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'touch') {
                      setHoverSlug((value) => (value === project.slug ? null : value))
                    }
                  }}
                  onFocus={() => setHoverSlug(project.slug)}
                  onBlur={() => setHoverSlug((value) => (value === project.slug ? null : value))}
                >
                  <span className="work-tab__thumb" aria-hidden="true">
                    <span className="work-tab__seal">
                      <ProjectSeal slug={project.slug} size={140} />
                    </span>
                  </span>
                  <span className="work-tab__index serif">{pad(index + 1)}</span>
                  <span className="work-tab__glyph" aria-hidden="true" />
                  <span className="work-tab__name">{project.name}</span>
                  {project.release ? (
                    <span className="work-tab__sub serif">{project.release.version}</span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div
            className="work__panel"
            key={activeProject.slug}
            id={`work-panel-${activeProject.slug}`}
            role="tabpanel"
            aria-labelledby={`work-tab-${activeProject.slug}`}
            tabIndex={0}
          >
            <p className="work__claim">{pick(activeProject.claim)}</p>
            <p className="work__proof">
              <span className="label">{pick(LABELS.proof)}</span>
              <span className="work__proof-text">{pick(activeProject.proofLine)}</span>
            </p>
            <div className="work__did">
              <p className="label work__did-label">{pick(ui.built)}</p>
              <ul className="work__did-list">
                {pick(activeProject.did).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <MetaPairs
              className="work__meta"
              items={[
                { label: pick(LABELS.stack), value: activeProject.stack.join(' · ') },
                { label: pick(LABELS.license), value: pick(activeProject.license) },
                { label: pick(LABELS.status), value: pick(activeProject.status) },
                ...(activeProject.release
                  ? [
                      {
                        label: pick(LABELS.release),
                        value: `${activeProject.release.version} · ${activeProject.release.date} · ${activeProject.release.commits} ${pick(LABELS.commits)}`,
                      },
                    ]
                  : []),
              ]}
            />
            <RuleLink href={activeProject.href} external dir="external" wide className="work__repo">
              {pick(LABELS.repo)}
            </RuleLink>
          </div>
        </div>
      </div>

      <RepoAnnex rows={ANNEX_ROWS} matchSlug={matchSlug} />

      <ChapterFoot chapter="work" source={pick(site.work.source)} />
    </section>
  )
}
