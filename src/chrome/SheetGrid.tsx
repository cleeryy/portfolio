import { useEffect, useRef } from 'react'
import './grid.css'

/* ============================================================================
   SheetGrid — the sheet's coordinate system
   ----------------------------------------------------------------------------
   Twelve columns across the printed field, one 1px rule per boundary, at 30%
   contour on paper. The layer is fixed at z 0, under every section. The one
   dark band (#security) paints its own fill, so while that band owns the
   viewport the grid lifts above it (z 1) and switches to `mix-blend-mode:
   lighten` with `--deep-2` as ink: it can only lift the empty band, never touch
   the type. That is the only state left — `#statement`'s chart state is gone.

   One IntersectionObserver, no scroll coupling, no animation, no reduced-motion
   variant: a printed rule is a state of the plate.
   ========================================================================== */

const RULES = 13
const STEP = 100 / (RULES - 1)

export default function SheetGrid() {
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const root = rootRef.current
    const band = document.querySelector<HTMLElement>('main > section.on-deep')
    if (!root || !band) return

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          root.dataset.deep = entry.isIntersecting ? 'true' : 'false'
        }
      },
      { rootMargin: '-5% 0px -5% 0px' },
    )
    observer.observe(band)

    return () => observer.disconnect()
  }, [])

  return (
    <div className="sheet-grid" ref={rootRef} aria-hidden="true" data-deep="false">
      {Array.from({ length: RULES }, (_, index) => (
        <span
          key={index}
          className="sheet-grid__rule"
          style={
            index === RULES - 1
              ? { insetInlineStart: 'auto', insetInlineEnd: 0 }
              : { insetInlineStart: `${index * STEP}%` }
          }
        />
      ))}
    </div>
  )
}
