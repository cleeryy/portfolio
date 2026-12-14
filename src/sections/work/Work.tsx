import { useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../../lib/i18n'
import { initSectionRig } from '../../lib/reveal'
import { chapterRef } from '../../lib/chapters'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import SplitText from '../../ui/SplitText'
import SourceLine from '../../chrome/SourceLine'
import Plate from './Plate'
import RepoAnnex from './RepoAnnex'
import './work.css'

/* ============================================================================
   Work — chapter 04, four plates and their annex
   ----------------------------------------------------------------------------
   Four plates in 2×2, separated by rules; no cards, no pin, no traverse, no
   fifth plate. Below, the annex of 20 repositories in two columns. Hovering or
   focusing a plate sets one slug: its annex line goes to ink, the others to
   40 %. The state is never the only copy of a fact — every line is printed.
   ========================================================================== */

export default function Work() {
  const { pick } = useLang()
  const rootRef = useRef<HTMLElement | null>(null)
  const [activeSlug, setActiveSlug] = useState<string | null>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const rig = initSectionRig(root)
    return () => rig.dispose()
  }, [])

  const projects = site.work.projects

  return (
    <section className="chapter work" id="work" aria-labelledby="work-title" ref={rootRef}>
      <span className="rig-tick" data-rig-tick="" aria-hidden="true" />

      <div className="chapter__inner">
        <header className="chapter__head">
          <p className="chapter__ref label" data-rig-ref="">
            {chapterRef('work')}
          </p>
          <SplitText
            as="h2"
            id="work-title"
            className="chapter__title"
            text={pick(site.work.title)}
          />
          <p className="chapter__lead" data-reveal-block="">
            {pick(site.work.lead)}
          </p>
        </header>

        <div className="plates" data-reveal-instrument="">
          {projects.map((project, index) => (
            <Plate key={project.slug} project={project} index={index} onActivate={setActiveSlug} />
          ))}
        </div>

        <RepoAnnex rows={inventory.annex.rows} activeSlug={activeSlug} />

        <SourceLine text={pick(site.work.source)} />
      </div>
    </section>
  )
}
