import { legalList } from '../content/legal'
import type { LegalDocId } from '../content/legal'
import { useLang } from '../lib/i18n'
import { ui } from './copy'
import './legal-links.css'

type LegalLinksProps = {
  /** Doc currently displayed: marks its link with aria-current="page". */
  current?: LegalDocId
}

/** The two legal links, shared by the chapter footers and the legal pages. */
export default function LegalLinks({ current }: LegalLinksProps) {
  const { pick } = useLang()
  return (
    <nav className="legal-links" aria-label={pick(ui.legalNav)}>
      {legalList.map((doc) => (
        <a
          key={doc.id}
          className="legal-link"
          href={doc.path}
          aria-current={current === doc.id ? 'page' : undefined}
        >
          {pick(doc.label)}
        </a>
      ))}
    </nav>
  )
}
