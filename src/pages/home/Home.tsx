import Cover from '../../sections/cover/Cover'
import Statement from '../../sections/statement/Statement'
import Lab from '../../sections/lab/Lab'
import Services from '../../sections/services/Services'
import Defense from '../../sections/defense/Defense'
import Practice from '../../sections/practice/Practice'
import Work from '../../sections/work/Work'
import Contact from '../../sections/contact/Contact'

/**
 * The page: eight chapters, one route, anchors only.
 * 01 cover · 02 statement · 03 lab · 04 services · 05 defense · 06 practice · 07 work · 08 contact.
 */
export default function Home() {
  return (
    <main id="top">
      <Cover />
      <Statement />
      <Lab />
      <Services />
      <Defense />
      <Practice />
      <Work />
      <Contact />
    </main>
  )
}
