import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { gsap } from 'gsap'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import type { Project } from '../../content/inventory'
import { site } from '../../content/site'
import { FLASH, PROJECT_COLORS } from '../../lib/palette'
import { useReducedMotion } from '../../lib/motion'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import MetaPairs from '../../ui/MetaPairs'
import RuleLink from '../../ui/RuleLink'
import Arrow from '../../ui/Arrow'
import ProjectPoster from '../../ui/ProjectPoster'
import ChapterFoot from '../../chrome/ChapterFoot'
import RepoAnnex from '../../sections/work/RepoAnnex'
import './v2-work.css'

/* ============================================================================
   V2Work — chapter 07 on /v2: variant C carousel, polished
   ----------------------------------------------------------------------------
   The premotio sticky list is replaced by a horizontal scroll-snap carousel:
   four slides (330×420 poster, name, claim, compact meta, repo rule-link),
   natural swipe / trackpad, 44px prev/next buttons, keyboard ← → Home End,
   live counter 01 / 04, then the 20-repo annex in the site grid.

   Continuous readout (owner's rule): every frame the GSAP ticker reads
   `position = scrollLeft / slideStep` and derives `slot = index − position`
   for each slide; the panel translates on Y by slot and fades by |slot| (no
   CSS transition, no lagging animation), while the nearest index drives the
   counter and the annex highlight. Reduced motion leaves the panels in their
   final state and jumps instantly.

   The track opts out of Lenis only for horizontal-dominant wheel gestures
   (`data-lenis-prevent-horizontal`) so a trackpad swipe scrolls the carousel
   while a vertical wheel keeps scrolling the page.
   ========================================================================== */

const PROJECTS = inventory.projects.rows
const LABELS = site.work.projectLabels
const ANNEX_ROWS = inventory.annex.rows
const TOTAL = PROJECTS.length

const COPY = {
  prev: { en: 'previous project', fr: 'projet précédent' } as Bi,
  next: { en: 'next project', fr: 'projet suivant' } as Bi,
  carousel: { en: 'Projects carousel', fr: 'Carrousel des projets' } as Bi,
  carouselRole: { en: 'carousel', fr: 'carrousel' } as Bi,
  slideRole: { en: 'slide', fr: 'diapositive' } as Bi,
} as const

const pad2 = (value: number) => String(value).padStart(2, '0')

/** Text is fully out at this distance from the active slot. */
const FADE_SPAN = 0.62

function compactMeta(project: Project, pick: <T>(pair: Bi<T>) => T) {
  const items: Array<{ label: string; value: string }> = [
    { label: pick(LABELS.stack), value: project.stack.join(' · ') },
    { label: pick(LABELS.status), value: pick(project.status) },
  ]
  if (project.release) {
    items.push({ label: pick(LABELS.release), value: project.release.version })
  }
  return items
}

export default function V2Work() {
  const { pick } = useLang()
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const positionRef = useRef(0)

  const activeProject = PROJECTS[active] ?? PROJECTS[0]
  const titleLabel = pick(site.work.title)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return
    const slides = Array.from(track.querySelectorAll<HTMLElement>('.v2work__slide'))
    const count = slides.length
    if (count === 0) return

    let step = 0
    let lastActive = -1
    let lastScroll = Number.NaN
    let visible = true

    const measure = () => {
      const first = slides[0]
      const second = slides[1]
      const width = first?.offsetWidth ?? 0
      step = first && second ? second.offsetLeft - first.offsetLeft : width
      if (!(step > 0)) step = width || 1
      lastScroll = Number.NaN
    }

    const clearVars = () => {
      for (const slide of slides) {
        slide.style.removeProperty('--v2-slot')
        slide.style.removeProperty('--v2-fade')
      }
    }

    const apply = () => {
      const raw = step > 0 ? track.scrollLeft / step : 0
      const position = Math.max(0, Math.min(count - 1, raw))
      positionRef.current = position
      const nearest = Math.max(0, Math.min(count - 1, Math.round(position)))
      if (nearest !== lastActive) {
        lastActive = nearest
        setActive(nearest)
      }
      if (reduced) return
      for (let i = 0; i < count; i += 1) {
        const slide = slides[i]
        if (!slide) continue
        const slot = Math.max(-1.15, Math.min(1.15, i - position))
        const t = Math.min(1, Math.abs(slot) / FADE_SPAN)
        const fade = 1 - t * t * (3 - 2 * t)
        slide.style.setProperty('--v2-slot', slot.toFixed(4))
        slide.style.setProperty('--v2-fade', fade.toFixed(3))
      }
    }

    if (reduced) clearVars()
    measure()
    apply()

    const tick = () => {
      if (!visible || document.hidden) return
      const scroll = track.scrollLeft
      if (scroll === lastScroll) return
      lastScroll = scroll
      apply()
    }
    gsap.ticker.add(tick)

    const intersection =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                visible = entry.isIntersecting
                if (visible) {
                  lastScroll = Number.NaN
                  apply()
                }
              }
            },
            { threshold: 0.01 },
          )
        : null
    intersection?.observe(track)

    const resize =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            measure()
            apply()
          })
        : null
    resize?.observe(track)

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!track.isConnected) return
        measure()
        apply()
      })
    }

    return () => {
      gsap.ticker.remove(tick)
      intersection?.disconnect()
      resize?.disconnect()
    }
  }, [reduced])

  const goTo = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const target = Math.max(0, Math.min(TOTAL - 1, index))
    const slide = track.querySelectorAll<HTMLElement>('.v2work__slide')[target]
    if (!slide) return
    track.scrollTo({ left: slide.offsetLeft, behavior: reduced ? 'auto' : 'smooth' })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const current = Math.round(positionRef.current)
    let next: number | null = null
    if (event.key === 'ArrowLeft') next = current - 1
    else if (event.key === 'ArrowRight') next = current + 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TOTAL - 1
    if (next === null) return
    event.preventDefault()
    goTo(next)
  }

  return (
    <section className="chapter v2work" id="work" aria-labelledby="work-title">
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

      <div className="v2work__rail">
        <div className="v2work__bar">
          <p className="v2work__counter" aria-live="polite" aria-atomic="true">
            {pad2(active + 1)} <span>/ {pad2(TOTAL)}</span>
          </p>
          <div className="v2work__controls">
            <button
              type="button"
              className="v2work__btn"
              aria-label={pick(COPY.prev)}
              aria-controls="v2work-track"
              disabled={active === 0}
              onClick={() => goTo(active - 1)}
            >
              <Arrow dir="left" />
            </button>
            <button
              type="button"
              className="v2work__btn"
              aria-label={pick(COPY.next)}
              aria-controls="v2work-track"
              disabled={active === TOTAL - 1}
              onClick={() => goTo(active + 1)}
            >
              <Arrow dir="right" />
            </button>
          </div>
        </div>

        <div
          id="v2work-track"
          ref={trackRef}
          className="v2work__track"
          role="region"
          aria-roledescription={pick(COPY.carouselRole)}
          aria-label={pick(COPY.carousel)}
          tabIndex={0}
          data-lenis-prevent-horizontal=""
          onKeyDown={onKeyDown}
        >
          {PROJECTS.map((project, slideIndex) => {
            const accent = FLASH[PROJECT_COLORS[project.slug] ?? 'blue']
            return (
              <article
                key={project.slug}
                className="v2work__slide"
                role="group"
                aria-roledescription={pick(COPY.slideRole)}
                aria-label={`${pad2(slideIndex + 1)} / ${pad2(TOTAL)}, ${project.name}`}
              >
                <div className="v2work__poster" aria-hidden="true">
                  <ProjectPoster project={project} />
                </div>
                <div className="v2work__panel">
                  <p className="v2work__kicker label">
                    <span className="v2work__sq" aria-hidden="true" style={{ background: accent }} />
                    ({pad2(slideIndex + 1)} / {pad2(TOTAL)}) · {project.year} · {pick(project.status)}
                  </p>
                  <h3 className="v2work__name">{project.name}</h3>
                  <p className="v2work__claim serif">{pick(project.claim)}</p>
                  <MetaPairs className="v2work__meta" items={compactMeta(project, pick)} />
                  <RuleLink href={project.href} external dir="external" className="v2work__repo">
                    {pick(LABELS.repo)}
                  </RuleLink>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      <RepoAnnex rows={ANNEX_ROWS} matchSlug={activeProject.slug} />
      <ChapterFoot chapter="work" />
    </section>
  )
}
