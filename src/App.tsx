import { useEffect } from 'react'
import RailNav from './chrome/RailNav'
import Clock from './chrome/Clock'
import Footer from './chrome/Footer'
import Home from './pages/home/Home'
import { useLang } from './lib/i18n'
import { initMotionSystem } from './lib/reveal'
import { anchorClick, initAnchorHash } from './lib/anchors'
import { ui } from './ui/copy'

/**
 * The shell: fixed rail + overlay menu + vertical clock, the five-chapter
 * page, the footer. i18n is provided in main.tsx; there is no router.
 */
export default function App() {
  const { pick } = useLang()

  useEffect(() => initMotionSystem(), [])
  useEffect(() => initAnchorHash(), [])

  return (
    <>
      <a className="skip-link" href="#network" onClick={anchorClick('network')}>
        {pick(ui.skip)}
      </a>
      <RailNav />
      <Clock />
      <Home />
      <Footer />
    </>
  )
}
