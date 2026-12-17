import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent } from 'react'
import { inventory } from '../../content/inventory'
import type { Project } from '../../content/inventory'
import { site } from '../../content/site'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { useReducedMotion } from '../../lib/motion'
import { FLASH, PROJECT_COLORS } from '../../lib/palette'
import MetaPairs from '../../ui/MetaPairs'
import RuleLink from '../../ui/RuleLink'
import Arrow from '../../ui/Arrow'
import ProjectPoster from '../../ui/ProjectPoster'
import type { DCarouselHandle } from './VariantDWebgl'
import './variant-d.css'

/* ============================================================================
   VariantD — 3D carousel experiment (v24, preview only)
   ----------------------------------------------------------------------------
   Four real projects (inventory.projects.rows) whose current ProjectPoster
   artwork is used as provisional card textures. The WebGL module and three
   are loaded by dynamic import only after the block approaches the viewport.
   The WebGL drum is the source of truth for the active project: the DOM panel
   and counter update from the continuous ring position (nearest project at
   the midpoint, panel lines translated/faded through --d-shift/--d-fade).
   Reduced motion or no WebGL: a static poster grid + the same DOM panel and
   controls, no 3D loop, no three download. The canvas is aria-hidden; the
   name, claim, proof, meta and repo link live in the DOM panel.
   ========================================================================== */

const PROJECTS = inventory.projects.rows
const LABELS = site.work.projectLabels
const TOTAL = PROJECTS.length

const pad2 = (value: number) => String(value).padStart(2, '0')
const wrapIndex = (value: number) => ((value % TOTAL) + TOTAL) % TOTAL
const accentFor = (project: Project) => FLASH[PROJECT_COLORS[project.slug] ?? 'blue']

const COPY = {
  dPrev: { en: 'previous project', fr: 'projet précédent' } as Bi,
  dNext: { en: 'next project', fr: 'projet suivant' } as Bi,
  dCarousel: { en: '3D projects carousel', fr: 'Carrousel 3D des projets' } as Bi,
  dCarouselRole: { en: 'carousel', fr: 'carrousel' } as Bi,
  dDragHint: { en: 'drag to turn, or ← →', fr: 'glisser pour tourner, ou ← →' } as Bi,
  dKeysHint: { en: '← → keys or buttons', fr: 'flèches ← → ou boutons' } as Bi,
  dChoose: { en: 'Show project', fr: 'Afficher le projet' } as Bi,
} as const

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl')
    return Boolean(context)
  } catch {
    return false
  }
}

function DCarouselClaim({ project }: { project: Project }) {
  const { pick } = useLang()
  return <p className="pvD__claim">{pick(project.claim)}</p>
}

function DPanelMeta({ project }: { project: Project }) {
  const { pick } = useLang()
  const items: Array<{ label: string; value: string }> = [
    { label: pick(LABELS.stack), value: project.stack.join(' · ') },
    { label: pick(LABELS.status), value: pick(project.status) },
  ]
  if (project.release) {
    items.push({ label: pick(LABELS.release), value: project.release.version })
  }
  return <MetaPairs className="pv-meta pvD__meta" items={items} />
}

export default function VariantD() {
  const { pick, lang } = useLang()
  const reduced = useReducedMotion()
  const [active, setActive] = useState(0)
  const [mode, setMode] = useState<'idle' | 'loading' | 'webgl' | 'fallback'>('idle')
  const [webglOk] = useState(() => supportsWebGL())
  const activeRef = useRef(active)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const viewerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const sourcesRef = useRef<HTMLDivElement | null>(null)
  const controllerRef = useRef<DCarouselHandle | null>(null)
  const lastLangRef = useRef(lang)

  const project = PROJECTS[active] ?? PROJECTS[0]
  const viewMode: 'idle' | 'loading' | 'webgl' | 'fallback' =
    reduced || !webglOk ? 'fallback' : mode

  useEffect(() => {
    activeRef.current = active
  }, [active])

  /* Load the WebGL module (and three) only when the block nears the viewport. */
  useEffect(() => {
    if (reduced || !webglOk) return
    const viewer = viewerRef.current
    if (!viewer) return

    let cancelled = false
    let observer: IntersectionObserver | null = null
    queueMicrotask(() => {
      if (!cancelled) setMode((current) => (current === 'webgl' ? 'idle' : current))
    })

    const load = async () => {
      if (cancelled) return
      setMode('loading')
      try {
        const module = await import('./VariantDWebgl')
        if (cancelled) return
        const canvas = canvasRef.current
        const sources = sourcesRef.current
        const fxRoot = rootRef.current
        if (!canvas || !sources || !fxRoot) throw new Error('Missing canvas, root or poster sources')
        const initial = wrapIndex(activeRef.current)
        const controller = await module.initDCarousel({
          canvas,
          fxRoot,
          sources,
          initialActive: initial,
          count: TOTAL,
          onIndexChange: (index) => {
            if (!cancelled) setActive(wrapIndex(index))
          },
        })
        if (cancelled) {
          controller.dispose()
          return
        }
        controllerRef.current = controller
        const wanted = wrapIndex(activeRef.current)
        if (wanted !== initial) controller.goTo(wanted)
        setMode('webgl')
      } catch {
        if (!cancelled) setMode('fallback')
      }
    }

    if (typeof IntersectionObserver === 'undefined') {
      queueMicrotask(() => {
        void load()
      })
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return
          observer?.disconnect()
          observer = null
          void load()
        },
        { rootMargin: '350px 0px', threshold: 0.01 },
      )
      observer.observe(viewer)
    }

    return () => {
      cancelled = true
      observer?.disconnect()
      const controller = controllerRef.current
      controllerRef.current = null
      controller?.dispose()
    }
  }, [reduced, webglOk])

  /* Re-rasterise the card textures when the copy language changes. */
  useEffect(() => {
    if (lastLangRef.current === lang) return
    lastLangRef.current = lang
    if (viewMode === 'webgl') void controllerRef.current?.refreshTextures()
  }, [lang, viewMode])

  const stepBy = (delta: number) => {
    const controller = controllerRef.current
    if (viewMode === 'webgl' && controller) {
      controller.step(delta)
      return
    }
    setActive((current) => wrapIndex(current + delta))
  }

  const goTo = (index: number) => {
    const controller = controllerRef.current
    if (viewMode === 'webgl' && controller) {
      controller.goTo(index)
      return
    }
    setActive(wrapIndex(index))
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') stepBy(-1)
    else if (event.key === 'ArrowRight') stepBy(1)
    else if (event.key === 'Home') goTo(0)
    else if (event.key === 'End') goTo(TOTAL - 1)
    else return
    event.preventDefault()
  }

  return (
    <div
      ref={rootRef}
      className="pvD"
      data-mode={viewMode}
      style={{ '--pv-accent': accentFor(project) } as CSSProperties}
    >
      <div
        id="pv-d-viewer"
        ref={viewerRef}
        className="pvD__viewer"
        role="group"
        aria-roledescription={pick(COPY.dCarouselRole)}
        aria-label={pick(COPY.dCarousel)}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <canvas ref={canvasRef} className="pvD__canvas" aria-hidden="true" />

        {viewMode !== 'webgl' ? (
          <div className="pvD__fallback" role="group" aria-label={pick(COPY.dChoose)}>
            {PROJECTS.map((item, index) => {
              const selected = index === active
              return (
                <button
                  key={item.slug}
                  type="button"
                  className={selected ? 'pvD__thumb is-active' : 'pvD__thumb'}
                  aria-pressed={selected}
                  aria-label={`${pick(COPY.dChoose)} ${item.name}`}
                  style={{ '--pv-accent': accentFor(item) } as CSSProperties}
                  onClick={() => goTo(index)}
                >
                  <span className="pvD__thumb-poster" aria-hidden="true">
                    <ProjectPoster project={item} />
                  </span>
                  <span className="pvD__thumb-name">
                    <span className="pvD__thumb-sq" aria-hidden="true" />
                    {item.name}
                  </span>
                </button>
              )
            })}
          </div>
        ) : null}
      </div>

      <div className="pvD__bar">
        <p className="pvD__counter" aria-live="polite" aria-atomic="true">
          {pad2(active + 1)} <span>/ {pad2(TOTAL)}</span>
        </p>
        <p className="pvD__hint label">
          {viewMode === 'webgl' ? pick(COPY.dDragHint) : pick(COPY.dKeysHint)}
        </p>
        <div className="pvD__controls">
          <button
            type="button"
            className="pvD__btn"
            aria-label={pick(COPY.dPrev)}
            aria-controls="pv-d-viewer"
            onClick={() => stepBy(-1)}
          >
            <Arrow dir="left" />
          </button>
          <button
            type="button"
            className="pvD__btn"
            aria-label={pick(COPY.dNext)}
            aria-controls="pv-d-viewer"
            onClick={() => stepBy(1)}
          >
            <Arrow dir="right" />
          </button>
        </div>
      </div>

      <div className="pvD__panel">
        <div className="pvD__panel-head">
          <p className="pvD__kicker label">
            <span className="pvD__sq" aria-hidden="true" />({pad2(active + 1)} / {pad2(TOTAL)}) ·{' '}
            {project.year} · {pick(project.status)}
          </p>
          <h3 className="pvD__name">{project.name}</h3>
          <DCarouselClaim project={project} />
        </div>
        <div className="pvD__panel-body">
          <p className="pvD__proof">
            <span className="label">{pick(LABELS.proof)}</span>
            <span>{pick(project.proofLine)}</span>
          </p>
          <DPanelMeta project={project} />
          <div className="pvD__repo">
            <RuleLink href={project.href} external dir="external">
              {pick(LABELS.repo)}
            </RuleLink>
          </div>
        </div>
      </div>

      {/* Hidden SVG sources for texture rasterisation (always current language). */}
      <div ref={sourcesRef} className="pvD__sources" aria-hidden="true">
        {PROJECTS.map((item) => (
          <ProjectPoster key={item.slug} project={item} />
        ))}
      </div>
    </div>
  )
}
