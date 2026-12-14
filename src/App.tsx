import { useEffect } from 'react'
import SheetGrid from './chrome/SheetGrid'
import NavBar from './chrome/NavBar'
import Footer from './chrome/Footer'
import Grain from './ui/Grain'
import Home from './pages/home/Home'
import { useLang } from './lib/i18n'
import { initMotionSystem } from './lib/reveal'
import { anchorClick, initAnchorHash } from './lib/anchors'
import { ui } from './ui/copy'

/**
 * The shell: the sheet chrome, the five-chapter page, the footer.
 * i18n is provided in `main.tsx`; there is no router — five anchors and the
 * cover's own links are the whole navigation.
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
      <SheetGrid />
      <NavBar />
      <Home />
      <Footer />
      <Grain />
    </>
  )
}
