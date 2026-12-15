import type { CSSProperties } from 'react'
import type { Service } from '../content/services'
import { FLASH } from '../lib/palette'
import './service-icon.css'

/* ============================================================================
   ServiceIcon — monochrome mask tile with a monogram fallback (v19)
   ----------------------------------------------------------------------------
   `service.icon` is a single-colour SVG under /icons (<serviceId>.svg). The
   mask is painted with `currentColor` so the tile can tint it: ink on the warm
   flash colours, paper on blue. When `icon` is null (5 services), the old
   two-letter monogram is rendered in the same box. No <img>, no preload.
   ========================================================================== */

type IconService = Pick<Service, 'name' | 'icon'>

type ServiceIconProps = {
  service: IconService
  /** Group colour for a tile background; omit for a bare icon. */
  accent?: string
  className?: string
}

function monogram(name: string): string {
  const letters = name.replace(/[^a-z0-9]/gi, '')
  return (letters.slice(0, 2) || name.slice(0, 1)).toUpperCase()
}

export default function ServiceIcon({ service, accent, className }: ServiceIconProps) {
  const style = accent
    ? ({
        '--icon-bg': accent,
        '--icon-fg': accent === FLASH.blue ? 'var(--paper)' : 'var(--ink)',
      } as CSSProperties)
    : undefined
  const classes = ['service-icon', accent ? 'service-icon--tile' : '', className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes} style={style} aria-hidden="true">
      {service.icon ? (
        <span
          className="service-icon__mask"
          style={{ '--icon': `url(${service.icon})` } as CSSProperties}
        />
      ) : (
        <span className="service-icon__mono">{monogram(service.name)}</span>
      )}
    </span>
  )
}
