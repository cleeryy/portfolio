import { useEffect, useRef } from 'react'
import type { MouseEvent } from 'react'
import { useLang } from '../lib/i18n'
import { scrollToAnchor } from '../lib/anchors'
import { chapters } from '../lib/chapters'
import { ui } from '../ui/copy'
import LangSwitch from '../ui/LangSwitch'
import Arrow from '../ui/Arrow'
import Motif from '../ui/Motif'
import { inventory } from '../content/inventory'
import { site } from '../content/site'
import { getLenis } from '../lib/scroll'
import NetworkMap from '../sections/network/NetworkMap'
import '../sections/network/network.css'
import './menu.css'

type MenuOverlayProps = {
  open: boolean
  onClose: (restoreFocus?: boolean) => void
}

const operations = inventory.operations.rows
const migration = operations.find((operation) => operation.beforeAfter)
if (!migration?.beforeAfter) throw new Error('inventory: the migration operation has no before/after state')
const beforeAfter = migration.beforeAfter

const segments = inventory.segments.rows
const doors = inventory.doors.rows
const nodes = inventory.nodes.members

/**
 * Full-screen menu dialog (desktop: orange panel + NetworkMap excerpt;
 * mobile: top-bar panel under the torn red bar). Focus trap, Esc, scroll lock;
 * focus returns to the burger unless an anchor takes it to a chapter heading.
 */
export default function MenuOverlay({ open, onClose }: MenuOverlayProps) {
  const { pick } = useLang()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const closeRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return

    const lenis = getLenis()
    lenis?.stop()
    document.documentElement.classList.add('menu-open')

    const frame = requestAnimationFrame(() => closeRef.current?.focus())

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const dialog = dialogRef.current
      if (!dialog) return
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0)
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (event.shiftKey) {
        if (active === first || !dialog.contains(active)) {
          event.preventDefault()
          last.focus()
        }
      } else if (active === last || !dialog.contains(active)) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      document.documentElement.classList.remove('menu-open')
      getLenis()?.start()
    }
  }, [open, onClose])

  if (!open) return null

  const links = site.profile.links.filter((link) => link.href !== null)
  const cv = links.find((link) => link.id === 'cv')
  const email = links.find((link) => link.id === 'email')
  const socials = links.filter((link) => link.id !== 'cv' && link.id !== 'email')

  const onAnchor = (id: string) => {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      onClose(false)
      requestAnimationFrame(() => scrollToAnchor(id))
    }
  }

  return (
    <div
      className="menu"
      id="menu-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menu-title"
      ref={dialogRef}
    >
      <div className="menu__panel">
        <Motif className="menu__motif" />

        <div className="menu__head">
          <p className="label menu__title" id="menu-title">
            {pick(ui.menuTitle)}
          </p>
          <button
            type="button"
            className="menu__close"
            ref={closeRef}
            onClick={() => onClose()}
            aria-label={pick(ui.closeMenu)}
          >
            <span>{pick(ui.close)}</span>
            <span className="menu__close-sign" aria-hidden="true" />
          </button>
        </div>

        <nav className="menu__nav" aria-label={pick(ui.chapters)}>
          {chapters.map((chapter) => (
            <a
              key={chapter.id}
              className="menu__link"
              href={`#${chapter.id}`}
              onClick={onAnchor(chapter.id)}
            >
              <span>{pick(chapter.label)}</span>
              <Arrow className="menu__link-arrow" />
            </a>
          ))}
        </nav>

        <div className="menu__foot">
          <div className="menu__row">
            <LangSwitch />
            {cv?.href ? (
              <a
                className="rect-btn rect-btn--black rect-btn--sm menu__cv"
                href={cv.href}
                target="_blank"
                rel="noreferrer"
                download
              >
                <span>{pick(ui.cvPdf)}</span>
                <Arrow />
              </a>
            ) : null}
          </div>
          <div className="menu__socials">
            {email?.href ? (
              <a className="underline" href={email.href}>
                {pick(email.note)}
              </a>
            ) : null}
            {socials.map((link) =>
              link.href ? (
                <a
                  key={link.id}
                  className="underline"
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.label}
                </a>
              ) : null,
            )}
          </div>
        </div>
      </div>

      <div className="menu__visual" aria-hidden="true">
        <NetworkMap
          segments={segments}
          doors={doors}
          nodes={nodes}
          cluster={inventory.nodes.cluster}
          quorum={inventory.nodes.quorum}
          beforeAfter={beforeAfter}
          phase="after"
          selected={null}
          mapTitle={pick(site.network.map.title)}
          mapNote={pick(site.network.map.note)}
          groupLabels={{
            nodes: pick(site.network.map.nodes),
            doors: pick(site.network.map.doors),
            segments: pick(site.network.map.segments),
          }}
          beforeBlockLabel={ui.beforeBlock}
        />
      </div>
    </div>
  )
}
