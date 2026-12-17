import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { inventory } from '../../content/inventory'
import type { Project } from '../../content/inventory'
import { site } from '../../content/site'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/motion'
import { FLASH, PROJECT_COLORS } from '../../lib/palette'
import { getLenis } from '../../lib/scroll'
import { ui } from '../../ui/copy'
import LangSwitch from '../../ui/LangSwitch'
import MetaPairs from '../../ui/MetaPairs'
import RuleLink from '../../ui/RuleLink'
import Arrow from '../../ui/Arrow'
import ProjectPoster from '../../ui/ProjectPoster'
import VariantD from './VariantD'
import Cursor from '../../chrome/Cursor'
import './preview.css'

/* ============================================================================
   Preview — /apercu-projets (temporary, v24)
   ----------------------------------------------------------------------------
   Four takes on the Projects chapter, one under the other, so they can be
   compared on the live site. The real Home chapter (#work) is untouched and
   this page is not linked from it. Real content only: `inventory.projects.rows`
   + `site.work.projectLabels`, posters reused from `ProjectPoster`.

   A — four stacked ~100svh sections, poster / text alternating (poster left
       on even projects, right on odd), simple arrival reveal, no sticky.
   B — 2×2 poster grid; a tile opens that project's sheet in a native modal
       dialog (Esc, scrim click, close button, focus return and trap built in).
   C — horizontal scroll-snap carousel: swipe/trackpad, prev/next, arrows,
       counter 01 / 04. No pin, no scrub.
   D — WebGL 3D drum of poster cards on a paper stage, turned by a damped
       spring (drag, arrows, keyboard); three loaded on demand near the
       viewport; static poster grid fallback for reduced motion / no WebGL.
   Reduced motion: no reveal / transitions, static final states.
   ========================================================================== */

const PROJECTS = inventory.projects.rows
const LABELS = site.work.projectLabels
const TOTAL = PROJECTS.length

const pad2 = (value: number) => String(value).padStart(2, '0')
const accentFor = (project: Project) => FLASH[PROJECT_COLORS[project.slug] ?? 'blue']

const COPY = {
  pageTitle: { en: 'Preview — Projects chapter', fr: 'Aperçu — chapitre Projets' } as Bi,
  kicker: { en: 'preview', fr: 'aperçu' } as Bi,
  title: { en: 'Projects — four takes', fr: 'Projets — quatre variantes' } as Bi,
  lead: {
    en: '4 takes on the Projects chapter: nothing is final, none of this touches the live site.',
    fr: '4 variantes du chapitre Projets, rien n’est définitif, aucune ne touche le site actuel.',
  } as Bi,
  variant: { en: 'take', fr: 'variante' } as Bi,
  aTitle: { en: 'Four stacked sections', fr: 'Quatre sections empilées' } as Bi,
  aDesc: {
    en: 'One section per screen, poster and text alternating, no sticky.',
    fr: 'Une section par écran, affiche et texte alternés, aucun collage.',
  } as Bi,
  bTitle: { en: '2×2 poster grid', fr: 'Grille 2×2 d’affiches' } as Bi,
  bDesc: {
    en: 'Four posters; click or press Enter to open the project sheet.',
    fr: 'Quatre affiches ; un clic ou Entrée ouvre la fiche du projet.',
  } as Bi,
  cTitle: { en: 'Horizontal carousel', fr: 'Carrousel horizontal' } as Bi,
  cDesc: {
    en: 'Snap scroll, arrows, keyboard and counter.',
    fr: 'Défilement aimanté, flèches, clavier et compteur.',
  } as Bi,
  dTitle: { en: '3D carousel', fr: 'Carrousel 3D' } as Bi,
  dDesc: {
    en: 'Ring of four posters in a paper space; drag, arrows or keys, damped turn, text follows the card.',
    fr: 'Anneau de quatre affiches dans un espace papier\u00a0; glisser, flèches ou clavier, rotation amortie, texte synchrone.',
  } as Bi,
  dNote: {
    en: 'Current posters are provisional test supports; they are not final artwork.',
    fr: 'Les affiches actuelles sont des supports de test provisoires\u00a0: elles ne sont pas validées.',
  } as Bi,
  noteLabel: { en: 'note', fr: 'note' } as Bi,
  openSheet: { en: 'open the sheet', fr: 'ouvrir la fiche' } as Bi,
  prev: { en: 'previous project', fr: 'projet précédent' } as Bi,
  next: { en: 'next project', fr: 'projet suivant' } as Bi,
  carousel: { en: 'Projects carousel', fr: 'Carrousel des projets' } as Bi,
  carouselRole: { en: 'carousel', fr: 'carrousel' } as Bi,
  slideRole: { en: 'slide', fr: 'diapositive' } as Bi,
} as const

function parisClock(date: Date): { label: string; iso: string } {
  const label = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return { label, iso: date.toISOString() }
}

function PreviewClock() {
  const [now, setNow] = useState(() => parisClock(new Date()))

  useEffect(() => {
    const tick = () => setNow(parisClock(new Date()))
    const delay = 60_000 - (Date.now() % 60_000)
    let interval = 0
    const timeout = window.setTimeout(() => {
      tick()
      interval = window.setInterval(tick, 60_000)
    }, delay)
    return () => {
      window.clearTimeout(timeout)
      if (interval) window.clearInterval(interval)
    }
  }, [])

  return (
    <p className="pv-header__clock">
      {site.contact.status.place}, France — <time dateTime={now.iso}>{now.label} CET</time>
    </p>
  )
}

/* Shared project copy blocks (A sections + B sheet) */
function Claim({ project, className }: { project: Project; className?: string }) {
  const { pick } = useLang()
  return <p className={className ? `pv-claim ${className}` : 'pv-claim'}>{pick(project.claim)}</p>
}

function ProofBlock({ project }: { project: Project }) {
  const { pick } = useLang()
  return (
    <p className="pv-proof">
      <span className="label">{pick(LABELS.proof)}</span>
      <span className="pv-proof__text">{pick(project.proofLine)}</span>
    </p>
  )
}

function DidBlock({ project }: { project: Project }) {
  const { pick } = useLang()
  return (
    <div className="pv-did">
      <p className="label pv-did__label">{pick(ui.built)}</p>
      <ul className="pv-did__list">
        {pick(project.did).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function metaItems(project: Project, pick: <T>(pair: Bi<T>) => T) {
  const items: Array<{ label: string; value: string }> = [
    { label: pick(LABELS.stack), value: project.stack.join(' · ') },
    { label: pick(LABELS.license), value: pick(project.license) },
    { label: pick(LABELS.status), value: pick(project.status) },
  ]
  if (project.release) {
    items.push({
      label: pick(LABELS.release),
      value: `${project.release.version} · ${project.release.date} · ${project.release.commits} ${pick(LABELS.commits)}`,
    })
  }
  items.push({ label: pick(LABELS.repo), value: project.href.replace(/^https?:\/\//, '') })
  return items
}

function ProjectMeta({ project, className }: { project: Project; className?: string }) {
  const { pick } = useLang()
  return (
    <MetaPairs
      className={className ? `pv-meta ${className}` : 'pv-meta'}
      items={metaItems(project, pick)}
    />
  )
}

function RepoLink({ project, className }: { project: Project; className?: string }) {
  const { pick } = useLang()
  return (
    <div className={className ? `pv-repo ${className}` : 'pv-repo'}>
      <RuleLink href={project.href} external dir="external">
        {pick(LABELS.repo)}
      </RuleLink>
    </div>
  )
}

function VariantHead({
  id,
  letter,
  title,
  desc,
  accent,
}: {
  id: string
  letter: string
  title: string
  desc: string
  accent: string
}) {
  const { pick } = useLang()
  return (
    <header className="pv-head">
      <p className="pv-head__letter" aria-hidden="true">
        {letter}
      </p>
      <div className="pv-head__text">
        <p className="pv-head__kicker">
          <span
            className="pv-head__sq"
            aria-hidden="true"
            style={{ '--glyph': accent } as CSSProperties}
          />
          ({pick(COPY.variant)} {letter})
        </p>
        <h2 className="pv-head__title" id={id}>
          {title}
        </h2>
        <p className="pv-head__desc">{desc}</p>
      </div>
    </header>
  )
}

/* -------------------------------------------------------------------------- */
/* A — four stacked full-screen sections                                      */
/* -------------------------------------------------------------------------- */

function VariantA() {
  const { pick } = useLang()
  const reduced = useReducedMotion()

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('.pvA__item'))
    if (!items.length) return
    if (reduced || typeof IntersectionObserver === 'undefined') {
      items.forEach((item) => item.classList.add('is-in'))
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-in')
          io.unobserve(entry.target)
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    )
    items.forEach((item) => {
      const rect = item.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) item.classList.add('is-in')
      else io.observe(item)
    })
    return () => io.disconnect()
  }, [reduced])

  return (
    <div className="pvA">
      {PROJECTS.map((project, index) => {
        const accent = accentFor(project)
        const reveal = (r: number) => ({ '--r': r } as CSSProperties)
        return (
          <section
            key={project.slug}
            className="pvA__item"
            aria-labelledby={`pvA-name-${project.slug}`}
            style={{ '--pv-accent': accent } as CSSProperties}
          >
            <div className="pvA__grid">
              <div className="pvA__poster pvA__reveal" style={reveal(0)}>
                <div className="pvA__poster-inner" aria-hidden="true">
                  <ProjectPoster project={project} />
                </div>
              </div>

              <div className="pvA__content">
                <p className="pvA__kicker label pvA__reveal" style={reveal(1)}>
                  <span className="pvA__sq" aria-hidden="true" />
                  <span>
                    ({pad2(index + 1)} / {pad2(TOTAL)})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{project.year}</span>
                  <span aria-hidden="true">·</span>
                  <span>{pick(project.status)}</span>
                </p>
                <h3
                  id={`pvA-name-${project.slug}`}
                  className="pvA__name pvA__reveal"
                  style={reveal(2)}
                >
                  {project.name}
                </h3>
                <div className="pvA__reveal" style={reveal(3)}>
                  <Claim project={project} />
                </div>
                <div className="pvA__reveal" style={reveal(4)}>
                  <ProofBlock project={project} />
                </div>
                <div className="pvA__reveal" style={reveal(5)}>
                  <DidBlock project={project} />
                </div>
                <div className="pvA__reveal" style={reveal(6)}>
                  <ProjectMeta project={project} className="pvA__meta" />
                </div>
                <div className="pvA__reveal" style={reveal(7)}>
                  <RepoLink project={project} className="pvA__repo" />
                </div>
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* B — 2×2 poster grid + sheet in a native modal dialog                       */
/* -------------------------------------------------------------------------- */

function VariantB() {
  const { pick } = useLang()
  const [active, setActive] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const project = active !== null ? (PROJECTS[active] ?? null) : null

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const lenis = getLenis()
    const root = document.documentElement
    if (active !== null) {
      if (!dialog.open) dialog.showModal()
      root.classList.add('pv-modal-open')
      lenis?.stop()
      const frame = requestAnimationFrame(() => closeRef.current?.focus())
      return () => cancelAnimationFrame(frame)
    }
    if (dialog.open) dialog.close()
    root.classList.remove('pv-modal-open')
    lenis?.start()
    return undefined
  }, [active])

  useEffect(() => {
    return () => {
      document.documentElement.classList.remove('pv-modal-open')
      getLenis()?.start()
    }
  }, [])

  const close = () => dialogRef.current?.close()

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== 'Tab') return
    const dialog = dialogRef.current
    if (!dialog) return
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null)
    if (!focusable.length) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    const current = document.activeElement
    if (event.shiftKey) {
      if (!current || current === first || current === dialog || !dialog.contains(current)) {
        event.preventDefault()
        last.focus()
      }
    } else if (current === last || current === dialog) {
      event.preventDefault()
      first.focus()
    }
  }

  return (
    <div className="pvB">
      <ul className="pvB__grid">
        {PROJECTS.map((item, index) => (
          <li className="pvB__cell" key={item.slug}>
            <button
              type="button"
              className="pvB__tile"
              style={{ '--pv-accent': accentFor(item) } as CSSProperties}
              aria-haspopup="dialog"
              aria-controls="pvB-dialog"
              onClick={() => setActive(index)}
            >
              <span className="pvB__poster" aria-hidden="true">
                <ProjectPoster project={item} />
              </span>
              <span className="pvB__info">
                <span className="pvB__tag label">
                  <span className="pvB__sq" aria-hidden="true" />
                  ({pad2(index + 1)} / {pad2(TOTAL)}) · {item.year} · {pick(item.status)}
                </span>
                <span className="pvB__name">{item.name}</span>
                <span className="pvB__open">
                  <span>{pick(COPY.openSheet)}</span>
                  <Arrow dir="right" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        id="pvB-dialog"
        ref={dialogRef}
        className="pvB__dialog"
        aria-labelledby="pvB-dialog-title"
        onClose={() => setActive(null)}
        onKeyDown={onDialogKeyDown}
        onClick={(event) => {
          if (event.target === dialogRef.current) close()
        }}
      >
        {project ? (
          <div
            className="pvB__sheet"
            style={{ '--pv-accent': accentFor(project) } as CSSProperties}
          >
            <header className="pvB__sheet-head">
              <p className="pvB__sheet-kicker label">
                <span className="pvB__sq" aria-hidden="true" />({pad2((active ?? 0) + 1)} / {pad2(TOTAL)}) ·{' '}
                {project.year} · {pick(LABELS.status)} {pick(project.status)}
              </p>
              <button
                type="button"
                ref={closeRef}
                className="pvB__close"
                onClick={close}
                aria-label={pick(ui.closeButton)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </header>
            <div className="pvB__sheet-body">
              <div className="pvB__sheet-poster" aria-hidden="true">
                <ProjectPoster project={project} />
              </div>
              <div className="pvB__sheet-text">
                <h3 className="pvB__sheet-name" id="pvB-dialog-title">
                  {project.name}
                </h3>
                <Claim project={project} className="pvB__claim" />
                <ProofBlock project={project} />
                <DidBlock project={project} />
                <ProjectMeta project={project} className="pvB__meta" />
                <RepoLink project={project} className="pvB__repo" />
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* C — horizontal scroll-snap carousel                                        */
/* -------------------------------------------------------------------------- */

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

function VariantC() {
  const { pick } = useLang()
  const reduced = useReducedMotion()
  const trackRef = useRef<HTMLDivElement | null>(null)
  const rafRef = useRef(0)
  const [index, setIndex] = useState(0)

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const readIndex = () => {
    const track = trackRef.current
    if (!track) return
    const slides = Array.from(track.querySelectorAll<HTMLElement>('.pvC__slide'))
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth)
    let best = 0
    if (slides.length && track.scrollLeft >= maxScroll - 2 && maxScroll > 2) {
      // The last slide cannot reach the left edge; at the end of the scroll
      // range it is the active one.
      best = slides.length - 1
    } else if (track.scrollLeft <= 2) {
      best = 0
    } else {
      let bestDist = Number.POSITIVE_INFINITY
      slides.forEach((slide, slideIndex) => {
        const dist = Math.abs(slide.offsetLeft - track.scrollLeft)
        if (dist < bestDist) {
          bestDist = dist
          best = slideIndex
        }
      })
    }
    setIndex((current) => (current === best ? current : best))
  }

  const onScroll = () => {
    if (rafRef.current) return
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = 0
      readIndex()
    })
  }

  const goTo = (next: number) => {
    const track = trackRef.current
    if (!track) return
    const target = Math.max(0, Math.min(TOTAL - 1, next))
    const slide = track.querySelectorAll<HTMLElement>('.pvC__slide')[target]
    if (!slide) return
    track.scrollTo({ left: slide.offsetLeft, behavior: reduced ? 'auto' : 'smooth' })
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goTo(index - 1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      goTo(index + 1)
    } else if (event.key === 'Home') {
      event.preventDefault()
      goTo(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      goTo(TOTAL - 1)
    }
  }

  return (
    <div className="pvC">
      <div className="pvC__bar">
        <p className="pvC__counter" aria-live="polite" aria-atomic="true">
          {pad2(index + 1)} / {pad2(TOTAL)}
        </p>
        <div className="pvC__controls">
          <button
            type="button"
            className="pvC__btn"
            aria-label={pick(COPY.prev)}
            aria-controls="pv-carousel-track"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            <Arrow dir="left" />
          </button>
          <button
            type="button"
            className="pvC__btn"
            aria-label={pick(COPY.next)}
            aria-controls="pv-carousel-track"
            disabled={index === TOTAL - 1}
            onClick={() => goTo(index + 1)}
          >
            <Arrow dir="right" />
          </button>
        </div>
      </div>

      <div
        id="pv-carousel-track"
        ref={trackRef}
        className="pvC__track"
        role="region"
        aria-roledescription={pick(COPY.carouselRole)}
        aria-label={pick(COPY.carousel)}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
      >
        {PROJECTS.map((project, slideIndex) => (
          <article
            key={project.slug}
            className="pvC__slide"
            role="group"
            aria-roledescription={pick(COPY.slideRole)}
            aria-label={`${pad2(slideIndex + 1)} / ${pad2(TOTAL)} — ${project.name}`}
            style={{ '--pv-accent': accentFor(project) } as CSSProperties}
          >
            <div className="pvC__poster" aria-hidden="true">
              <ProjectPoster project={project} />
            </div>
            <div className="pvC__body">
              <p className="pvC__kicker label">
                <span className="pvC__sq" aria-hidden="true" />({pad2(slideIndex + 1)} / {pad2(TOTAL)}) ·{' '}
                {project.year} · {pick(project.status)}
              </p>
              <h3 className="pvC__name">{project.name}</h3>
              <Claim project={project} className="pvC__claim" />
              <MetaPairs className="pv-meta pvC__meta" items={compactMeta(project, pick)} />
              <RepoLink project={project} className="pvC__repo" />
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Page                                                                        */
/* -------------------------------------------------------------------------- */

export default function Preview() {
  const { pick, lang } = useLang()

  useEffect(() => {
    const previous = document.title
    document.title = `${pick(COPY.pageTitle)} — Cléry Arque-Ferradou`
    return () => {
      document.title = previous
    }
  }, [lang, pick])

  return (
    <>
      <div className="pv-page">
        <header className="pv-header">
          <a className="pv-header__brand" href="/" aria-label={ui.brand}>
            <span className="pv-header__mark" aria-hidden="true" />
            <span className="pv-header__word" aria-hidden="true">
              {ui.brand}
            </span>
          </a>
          <PreviewClock />
          <LangSwitch className="pv-header__lang" />
        </header>

        <main className="pv-main">
          <header className="pv-intro">
            <p className="pv-intro__label">
              <span aria-hidden="true">(</span>
              {pick(COPY.kicker)}
              <span aria-hidden="true">)</span>
            </p>
            <h1 className="pv-intro__title">{pick(COPY.title)}</h1>
            <p className="pv-intro__lead">{pick(COPY.lead)}</p>
          </header>

          <article className="pv-block" aria-labelledby="pv-a-title">
            <VariantHead
              id="pv-a-title"
              letter="A"
              accent={FLASH.blue}
              title={pick(COPY.aTitle)}
              desc={pick(COPY.aDesc)}
            />
            <VariantA />
          </article>

          <article className="pv-block" aria-labelledby="pv-b-title">
            <VariantHead
              id="pv-b-title"
              letter="B"
              accent={FLASH.red}
              title={pick(COPY.bTitle)}
              desc={pick(COPY.bDesc)}
            />
            <VariantB />
          </article>

          <article className="pv-block" aria-labelledby="pv-c-title">
            <VariantHead
              id="pv-c-title"
              letter="C"
              accent={FLASH.yellow}
              title={pick(COPY.cTitle)}
              desc={pick(COPY.cDesc)}
            />
            <VariantC />
          </article>

          <article className="pv-block" aria-labelledby="pv-d-title">
            <VariantHead
              id="pv-d-title"
              letter="D"
              accent={FLASH.cyan}
              title={pick(COPY.dTitle)}
              desc={pick(COPY.dDesc)}
            />
            <p className="pvD__note">
              <span className="pvD__note-label label">{pick(COPY.noteLabel)}</span>
              <span>{pick(COPY.dNote)}</span>
            </p>
            <VariantD />
          </article>
        </main>
      </div>
      <Cursor />
    </>
  )
}
