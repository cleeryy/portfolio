/* ============================================================================
   Motif — static broken-stripe vector grid (Monument language, our drawing)
   ----------------------------------------------------------------------------
   A generated set of broken vertical stripes in perspective, drawn once at
   module load as SVG paths. No canvas, no animation loop; the colour is
   inherited (`currentColor`) and the parent sets opacity.
   ========================================================================== */

const LINE_COUNT = 34

function buildPaths(): string[] {
  const paths: string[] = []
  for (let i = 0; i < LINE_COUNT; i += 1) {
    const x = -260 + i * 78
    const pull = (x - 720) / 720
    const points: Array<[number, number]> = [
      [x, -60],
      [x + 18 * pull + 16, 170],
      [x + 42 * pull - 14, 380],
      [x + 66 * pull + 12, 590],
      [x + 104 * pull, 960],
    ]
    paths.push(
      'M' +
        points
          .map(([px, py]) => `${px.toFixed(1)} ${py}`)
          .join(' L '),
    )
  }
  return paths
}

const PATHS = buildPaths()

type MotifProps = {
  className?: string
}

export default function Motif({ className }: MotifProps) {
  return (
    <svg
      className={className ? `motif ${className}` : 'motif'}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.4">
        {PATHS.map((d, index) => (
          <path key={index} d={d} />
        ))}
      </g>
    </svg>
  )
}
