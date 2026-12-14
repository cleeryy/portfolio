import { useLang } from '../lib/i18n'
import { scrollToAnchor } from '../lib/anchors'
import { site } from '../content/site'
import RolloverLink from '../ui/Rollover'
import { ui } from '../ui/copy'
import './footer.css'

/** The printed credit year, read once at module load. */
const year = new Date().getFullYear()

/**
 * The footer: the cropped wordmark, the credit, the way back to the top and
 * the last source line. The wordmark is decoration behind the links, cut by
 * the footer's bottom edge.
 */
export default function Footer() {
  const { pick } = useLang()

  return (
    <footer className="clp">
      <span className="clp__ghost" aria-hidden="true">
        {ui.brand}
      </span>

      <div className="clp__inner">
        <p className="clp__credit">
          <span className="clp__year">© {year}</span> <span>{pick(ui.credit)}</span>
        </p>

        <RolloverLink
          className="clp__top"
          href="#cover"
          text={pick(ui.backToTop)}
          onClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            scrollToAnchor('cover')
          }}
        />

        <p className="source-line clp__source">{pick(site.contact.source)}</p>
      </div>
    </footer>
  )
}
