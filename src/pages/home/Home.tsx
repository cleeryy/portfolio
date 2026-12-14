import Cover from '../../sections/cover/Cover'
import Network from '../../sections/network/Network'
import Security from '../../sections/security/Security'
import FactMarquee from '../../chrome/FactMarquee'
import Work from '../../sections/work/Work'
import Contact from '../../sections/contact/Contact'

/**
 * The page: five chapters, one route, anchors only.
 * 01 cover · 02 network · 03 security · [fact marquee] · 04 work · 05 contact.
 */
export default function Home() {
  return (
    <main id="top">
      <Cover />
      <Network />
      <Security />
      <FactMarquee />
      <Work />
      <Contact />
    </main>
  )
}
