import type { MouseEvent, ReactNode } from 'react'
import Arrow from './Arrow'
import type { ArrowDir } from './Arrow'

type RuleLinkProps = {
  href: string
  children: ReactNode
  /** Right-hand end content (a value, a word) before the arrow. */
  end?: ReactNode
  dir?: ArrowDir
  external?: boolean
  download?: boolean
  className?: string
  wide?: boolean
  large?: boolean
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void
}

/**
 * The reference's rule link: a 1px top rule that slides out and back in
 * (1s, cubic-bezier(.19,1,.22,1)) with an arrow that leans in on hover.
 */
export default function RuleLink({
  href,
  children,
  end,
  dir = 'right',
  external = false,
  download = false,
  className,
  wide = false,
  large = false,
  onClick,
}: RuleLinkProps) {
  const classes = ['rule-link', wide ? 'rule-link--wide' : '', large ? 'rule-link--lg' : '', className ?? '']
    .filter(Boolean)
    .join(' ')
  const externalProps = external ? { target: '_blank', rel: 'noreferrer' } : {}
  const downloadProps = download ? { download: '' } : {}
  return (
    <a className={classes} href={href} onClick={onClick} {...externalProps} {...downloadProps}>
      <span className="swap-rule" aria-hidden="true" />
      <span className="rule-link__label">{children}</span>
      {end !== undefined || dir ? (
        <span className="rule-link__end">
          {end}
          {dir ? <Arrow dir={dir} /> : null}
        </span>
      ) : null}
    </a>
  )
}
