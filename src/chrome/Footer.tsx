import { useLang } from '../lib/i18n'
import { anchorClick } from '../lib/anchors'
import { chapters } from '../lib/chapters'
import { site } from '../content/site'
import { ui } from '../ui/copy'
import Motif from '../ui/Motif'
import SourceLine from './SourceLine'
import './footer.css'

const year = new Date().getFullYear()

/**
 * Black footer: broken-stripe motif, giant cleeryy wordmark, chapter anchors,
 * CV + social links, big email, source line and back-to-top.
 */
export default function Footer() {
  const { pick } = useLang()
  const links = site.profile.links.filter((link) => link.href !== null)
  const email = links.find((link) => link.id === 'email')
  const cv = links.find((link) => link.id === 'cv')
  const socials = links.filter((link) => link.id !== 'email' && link.id !== 'cv')

  return (
    <footer className="clp">
      <Motif className="clp__motif" />

      <div className="clp__inner">
        <div className="clp__top">
          <p className="clp__wordmark" aria-label={ui.brand}>
            <span aria-hidden="true">cleeryy</span>
          </p>

          <div className="clp__cols">
            <nav className="clp__col" aria-label={pick(ui.chapters)}>
              <p className="label clp__col-title">{pick(ui.footerExplore)}</p>
              <ul className="clp__list">
                {chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <a className="clp__link underline" href={`#${chapter.id}`} onClick={anchorClick(chapter.id)}>
                      {pick(chapter.label)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="clp__col">
              <p className="label clp__col-title">{pick(ui.footerElsewhere)}</p>
              <ul className="clp__list">
                {cv?.href ? (
                  <li>
                    <a
                      className="clp__link underline"
                      href={cv.href}
                      target="_blank"
                      rel="noreferrer"
                      download
                    >
                      {pick(ui.cvPdf)}
                    </a>
                  </li>
                ) : null}
                {socials.map((link) =>
                  link.href ? (
                    <li key={link.id}>
                      <a
                        className="clp__link underline"
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {link.label}
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          </div>
        </div>

        <div className="clp__bottom">
          {email?.href ? (
            <a className="clp__email" href={email.href}>
              {pick(email.note)}
            </a>
          ) : null}

          <div className="clp__meta">
            <SourceLine text={pick(site.contact.source)} />
            <div className="clp__meta-row">
              <p className="label clp__credit">
                © {year} {pick(ui.credit)}
              </p>
              <a className="link-draw clp__top-link" href="#cover" onClick={anchorClick('cover')}>
                <span>{pick(ui.backToTop)}</span>
                <span aria-hidden="true">↑</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
