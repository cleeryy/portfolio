import './ghost.css'

/* ============================================================================
   Ghost — the static overprint in the H1
   ----------------------------------------------------------------------------
   The name is printed twice: an ink copy in normal flow, and a crimson plate
   behind it, set one hair to the right and a fraction below — a misregistration
   you can see at rest. There is no pointer loop, no velocity, no animation:
   the plate is static (`ghost.css`). The cover intro may clip the ink copy
   through `mask` and release the plate when the ink lands.

   The plate is generated content (`data-text`), so the DOM holds one copy of
   the text and the accessibility tree reads the ink only. H1 only.
   ========================================================================== */

type GhostProps = {
  text: string
  id?: string
  className?: string
  mask?: boolean
}

export default function Ghost({ text, id, className, mask = false }: GhostProps) {
  return (
    <h1 className={className ? `ghost ${className}` : 'ghost'} id={id} data-ghost={mask ? 'wait' : 'ready'}>
      {mask ? (
        <span className="ghost__mask">
          <span className="ghost__ink" data-ghost-ink="">
            {text}
          </span>
        </span>
      ) : (
        <span className="ghost__ink">{text}</span>
      )}
      <span className="ghost__plate" aria-hidden="true" data-text={text} />
    </h1>
  )
}
