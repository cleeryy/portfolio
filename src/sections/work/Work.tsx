import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import type { Project } from '../../content/inventory'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import { FLASH, PROJECT_COLORS, flashAt } from '../../lib/palette'
import { useReducedMotion } from '../../lib/motion'
import { getLenis } from '../../lib/scroll'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import MetaPairs from '../../ui/MetaPairs'
import RuleLink from '../../ui/RuleLink'
import ProjectPoster from '../../ui/ProjectPoster'
import ChapterFoot from '../../chrome/ChapterFoot'
import RepoAnnex from './RepoAnnex'
import './work.css'

gsap.registerPlugin(ScrollTrigger)

/* ============================================================================
   Work — chapter 06: the library list (v18) + the 20-repo annex
   ----------------------------------------------------------------------------
   Desktop/tablet: a 100svh sticky stage inside a 370svh scroll track. One
   ScrollTrigger scrubs the active project 0→3 (reversible): the left list
   shows the four project names in large type, stepped opacities by distance
   (1 / .6 / .5 / .45), a 64px active indent and a dynamic graduated ruler +
   bold arrow in the gutter. The right panel keeps the active project's
   330×420 poster cover and all its copy; inactive panels stay in the DOM (size reserved) but
   are inert + aria-hidden, so the list buttons are the single control.

   A row click scrolls to the middle of that project's band on the track;
   Arrow keys move focus and scroll; Enter/Space activate (native buttons).
   The mobile deck (≤767) is the v15 horizontal snap tabs + panel, unchanged
   in behaviour, with the annex in one column.

   Reduced motion (system or stored override): no sticky, no scrub, no spring
   — the track is a normal-height block and the list switches panels
   instantly.
   ========================================================================== */

const PROJECTS = site.work.projects
const LABELS = site.work.projectLabels
const ANNEX_ROWS = inventory.annex.rows
const ROW_OPACITY = [1, 0.6, 0.5, 0.45] as const

const pad = (value: number) => String(value).padStart(2, '0')

const opacityFor = (distance: number) =>
  ROW_OPACITY[Math.min(ROW_OPACITY.length - 1, Math.max(0, distance))]

function ProjectDetails({ project }: { project: Project }) {
  const { pick } = useLang()
  return (
    <>
      <p className="work__claim">{pick(project.claim)}</p>
      <p className="work__proof">
        <span className="label">{pick(LABELS.proof)}</span>
        <span className="work__proof-text">{pick(project.proofLine)}</span>
      </p>
      <div className="work__did">
        <p className="label work__did-label">{pick(ui.built)}</p>
        <ul className="work__did-list">
          {pick(project.did).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <MetaPairs
        className="work__meta"
        items={[
          { label: pick(LABELS.stack), value: project.stack.join(' · ') },
          { label: pick(LABELS.license), value: pick(project.license) },
          { label: pick(LABELS.status), value: pick(project.status) },
          ...(project.release
            ? [
                {
                  label: pick(LABELS.release),
                  value: `${project.release.version} · ${project.release.date} · ${project.release.commits} ${pick(LABELS.commits)}`,
                },
              ]
            : []),
        ]}
      />
      <RuleLink href={project.href} external dir="external" wide className="work__repo">
        {pick(LABELS.repo)}
      </RuleLink>
    </>
  )
}

export default function Work() {
  const { pick } = useLang()
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const tabsRef = useRef<HTMLDivElement | null>(null)
  const scrollRaf = useRef(0)

  const activeProject = PROJECTS[active] ?? PROJECTS[0]
  const titleLabel = pick(site.work.title)

  /* One ScrollTrigger for the whole library track (desktop/tablet only).
     Reversible: scrolling back up lowers the index again. */
  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track || reduced) return

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px)', () => {
      const update = (progress: number) => {
        // The ruler ticks drift and stretch continuously with the scrub.
        track.style.setProperty('--work-progress', progress.toFixed(4))
        // A hair of tolerance so an exact 25 / 50 / 75 % scroll position
        // (rounded to a whole pixel by the browser) still lands on the
        // intended project instead of the one before.
        const next = Math.min(
          PROJECTS.length - 1,
          Math.max(0, Math.floor(progress * PROJECTS.length + 0.001)),
        )
        setActive((current) => (current === next ? current : next))
      }
      const trigger = ScrollTrigger.create({
        trigger: track,
        start: 'top top',
        end: 'bottom bottom',
        invalidateOnRefresh: true,
        onUpdate: (self) => update(self.progress),
        onRefresh: (self) => update(self.progress),
      })
      update(trigger.progress)
      return () => {
        trigger.kill()
        track.style.removeProperty('--work-progress')
      }
    })

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (track.isConnected) ScrollTrigger.refresh()
      })
    }

    return () => mm.revert()
  }, [reduced])

  const goToProject = (index: number) => {
    const next = ((index % PROJECTS.length) + PROJECTS.length) % PROJECTS.length
    const track = trackRef.current
    const mobile = window.matchMedia('(max-width: 767px)').matches
    if (reduced || mobile || !track) {
      setActive(next)
      return
    }
    const rect = track.getBoundingClientRect()
    const top = rect.top + window.scrollY
    const range = Math.max(0, rect.height - window.innerHeight)
    const y = top + ((next + 0.5) / PROJECTS.length) * range
    const lenis = getLenis()
    if (lenis) {
      lenis.scrollTo(y, { duration: 0.9 })
    } else {
      window.scrollTo({ top: y, behavior: 'smooth' })
    }
  }

  const focusRow = (index: number) => {
    const project = PROJECTS[index]
    if (!project) return
    document.getElementById(`work-row-${project.slug}`)?.focus()
  }

  const onRowKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = index + 1
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = index - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = PROJECTS.length - 1
    if (next === null) return
    event.preventDefault()
    const target = ((next % PROJECTS.length) + PROJECTS.length) % PROJECTS.length
    if (reduced) {
      setActive(target)
      requestAnimationFrame(() => focusRow(target))
    } else {
      requestAnimationFrame(() => focusRow(target))
      goToProject(target)
    }
  }

  /* Mobile deck (v15): roving tabs + horizontal snap list. */
  const focusTab = useCallback((index: number) => {
    const project = PROJECTS[index]
    if (!project) return
    const el = document.getElementById(`work-tab-${project.slug}`)
    el?.focus()
    if (window.matchMedia('(max-width: 767px)').matches) {
      el?.scrollIntoView({
        inline: 'start',
        block: 'nearest',
        behavior: reduced ? 'auto' : 'smooth',
      })
    }
  }, [reduced])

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
        <Reveal as="div" block delay={0.02} className="chapter__label label">
          <span aria-hidden="true">(</span>
          {titleLabel}
          <span aria-hidden="true">)</span>
        </Reveal>
        <ChapterTitle id="work-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead">
          <p data-color-scramble>{pick(site.work.lead)}</p>
        </Reveal>
      </div>

      {/* Desktop / tablet: sticky library list — hidden at ≤767. */}
      <div className="work__track" ref={trackRef}>
        <div className="work__sticky">
          <div className="work__library">
            <div
              className="work__list-wrap"
              style={{ '--work-active': active } as CSSProperties}
            >
              <span className="work__ruler" aria-hidden="true">
                <span className="work__ruler-ticks" />
                <span className="work__ruler-mark" />
              </span>
              <div className="work__list" role="group" aria-label={titleLabel}>
                <span className="work__arrow" aria-hidden="true">
                  <svg viewBox="0 0 48 28" aria-hidden="true" focusable="false">
                    <path
                      d="M2 14H43M31 4L45 14L31 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="square"
                      strokeLinejoin="miter"
                    />
                  </svg>
                </span>
                {PROJECTS.map((project, index) => {
                  const selected = index === active
                  const level = opacityFor(Math.abs(index - active))
                  return (
                    <button
                      key={project.slug}
                      id={`work-row-${project.slug}`}
                      type="button"
                      className="work-row"
                      aria-current={selected ? 'true' : undefined}
                      aria-pressed={selected}
                      aria-controls={`work-panel-${project.slug}`}
                      style={{ opacity: level } as CSSProperties}
                      onClick={() => goToProject(index)}
                      onKeyDown={(event) => onRowKeyDown(event, index)}
                    >
                      <span className="work-row__inner">
                        <Reveal as="span" block delay={0.12 + index * 0.06}>
                          <span className="work-row__label">{project.name}</span>
                        </Reveal>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="work__view">
              <div className="work__cover-col">
                <p className="work__counter label">
                  ({pad(active + 1)} / {pad(PROJECTS.length)})
                </p>
                <div className="work__cover" key={activeProject.slug} aria-hidden="true">
                  <ProjectPoster project={activeProject} />
                </div>
              </div>

              <div className="work__panels">
                {PROJECTS.map((project, index) => {
                  const selected = index === active
                  return (
                    <article
                      key={project.slug}
                      id={`work-panel-${project.slug}`}
                      className={selected ? 'work-panel is-active' : 'work-panel'}
                      aria-labelledby={`work-row-${project.slug}`}
                      aria-hidden={selected ? undefined : 'true'}
                      inert={!selected}
                    >
                      <ProjectDetails project={project} />
                    </article>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile (≤767): v15 horizontal snap deck — hidden on desktop. */}
      <div className="work__deck">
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
                aria-controls={`work-deck-panel-${project.slug}`}
                tabIndex={selected ? 0 : -1}
                className={selected ? 'work-tab is-active' : 'work-tab'}
                data-press=""
                style={{ '--i': index, '--glyph': accent } as CSSProperties}
                onClick={() => activate(index)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
              >
                <span className="work-tab__thumb" aria-hidden="true">
                  <ProjectPoster project={project} />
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
          id={`work-deck-panel-${activeProject.slug}`}
          role="tabpanel"
          aria-labelledby={`work-tab-${activeProject.slug}`}
          tabIndex={0}
        >
          <ProjectDetails project={activeProject} />
        </div>
      </div>

      <RepoAnnex rows={ANNEX_ROWS} matchSlug={activeProject.slug} />

      <ChapterFoot chapter="work" />
    </section>
  )
}
