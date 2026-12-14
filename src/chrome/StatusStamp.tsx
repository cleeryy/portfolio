type StatusStampProps = {
  text: string
  /** The one word printed in maroon; must be a substring of `text`. */
  accent?: string
  className?: string
}

/**
 * The paper stamp: solid slip, −1.5° rotation, one maroon word. Surfaces
 * restyle it locally (black band, receipt); the accent is `.status-stamp__accent`.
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
