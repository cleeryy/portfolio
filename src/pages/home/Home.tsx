import Cover from '../../sections/cover/Cover'
import Lab from '../../sections/lab/Lab'
import Services from '../../sections/services/Services'
import Defense from '../../sections/defense/Defense'
import Practice from '../../sections/practice/Practice'
import Work from '../../sections/work/Work'
import Contact from '../../sections/contact/Contact'

/**
 * The page: seven chapters, one route, anchors only.
 * 01 cover · 02 lab · 03 services · 04 defense · 05 practice · 06 work · 07 contact.
 */
export default function Home() {
  return (
    <main id="top">
      <Cover />
      <Lab />
      <Services />
      <Defense />
      <Practice />
      <Work />
      <Contact />
    </main>
  )
}
