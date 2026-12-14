type StatusStampProps = {
  text: string
  /** The one word printed in crimson; must be a substring of `text`. */
  accent?: string
  className?: string
}

/**
 * The dossier's stamp: a 1px frame, −1.5° rotation, one crimson word.
 * Colour is inherited from the surface (ink on paper, pale ink on the deep
 * band); the accent uses `--mark`, which is remapped on `.on-deep`.
 */
export default function StatusStamp({ text, accent, className }: StatusStampProps) {
  const at = accent ? text.indexOf(accent) : -1

  return (
    <span className={className ? `status-stamp ${className}` : 'status-stamp'}>
      {at < 0 || !accent ? (
        text
      ) : (
        <>
          {text.slice(0, at)}
          <span className="status-stamp__accent">{accent}</span>
          {text.slice(at + accent.length)}
        </>
      )}
    </span>
  )
}
