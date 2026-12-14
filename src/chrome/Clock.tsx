import { useEffect, useState } from 'react'
import { useLang } from '../lib/i18n'
import { chapterIds } from '../lib/chapters'
import { observeCurrentSection } from '../lib/currentSection'
import { inventory } from '../content/inventory'
import { ui } from '../ui/copy'
import './clock.css'

function parisTime(date: Date): { label: string; iso: string } {
  const label = new Intl.DateTimeFormat('fr-FR', {
    timeZone: 'Europe/Paris',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date)
  return { label, iso: date.toISOString() }
}

/**
 * Vertical clock on the right (hidden below 1025px): Toulouse local time in
 * Europe/Paris, refreshed each minute. Tone switches to dark over the cream
 * Work band.
 */
export default function Clock() {
  const { pick } = useLang()
  const [now, setNow] = useState(() => parisTime(new Date()))
  const [active, setActive] = useState('cover')

  useEffect(() => {
    const tick = () => setNow(parisTime(new Date()))
    const delay = 60_000 - (Date.now() % 60_000)
    let interval = 0
    const timeout = window.setTimeout(() => {
      tick()
      interval = window.setInterval(tick, 60_000)
    }, delay)
    return () => {
      window.clearTimeout(timeout)
      if (interval) window.clearInterval(interval)
    }
  }, [])

  useEffect(() => {
    return observeCurrentSection(chapterIds, (id) => {
      if (id) setActive(id)
    })
  }, [])

  const place = inventory.contact.status.place.toUpperCase()

  return (
    <aside className="clock" data-tone={active === 'work' ? 'dark' : 'light'} aria-label={pick(ui.clockLabel)}>
      <span className="clock__place">{place}</span>
      <time className="clock__time" dateTime={now.iso}>
        {now.label}
      </time>
    </aside>
  )
}
