type ArrowProps = {
  className?: string
}

/** Chunky block arrow used in rect buttons, menu links and the cover. */
export default function Arrow({ className }: ArrowProps) {
  return (
    <svg
      className={className ? `arrow ${className}` : 'arrow'}
      viewBox="0 0 100 84"
      aria-hidden="true"
      focusable="false"
    >
      <path fill="currentColor" d="M0 31h58V4l42 38-42 38V53H0z" />
    </svg>
  )
}
