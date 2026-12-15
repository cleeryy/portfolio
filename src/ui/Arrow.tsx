type ArrowDir = 'right' | 'left' | 'up' | 'down' | 'external'

type ArrowProps = {
  dir?: ArrowDir
  className?: string
}

const PATHS: Record<ArrowDir, string> = {
  right: 'M1 6h10M7 2l4 4-4 4',
  left: 'M11 6H1M5 2 1 6l4 4',
  up: 'M6 11V1M2 5l4-4 4 4',
  down: 'M6 1v10M2 7l4 4 4-4',
  external: 'M2.5 9.5 9.5 2.5M4 2.5h5.5V8',
}

/** Thin inline arrow (0.72em) used in rule-links and the tail. */
export default function Arrow({ dir = 'right', className }: ArrowProps) {
  return (
    <svg
      className={className ? `arrow ${className}` : 'arrow'}
      data-dir={dir}
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d={PATHS[dir]} />
    </svg>
  )
}

export type { ArrowDir }
