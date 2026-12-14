import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { site } from '../../content/site'
import { ui } from '../../ui/copy'
import './cover.css'

/**
 * The measured cartouche: four graduated rulers at one scale (1 tick = 1
 * unit) plus the source line. Values, labels and derivations come from
 * `site.readings`; nothing is restated here.
 */
export default function Cartouche() {
  const { pick } = useLang()

  return (
    <figure className="cartouche">
      <figcaption className="sr-only">{pick(ui.cartoucheTitle)}</figcaption>
      <dl className="cartouche__grid">
        {site.readings.map((reading) => {
          const ticks = Number.parseInt(reading.value, 10)
          const style = { '--ticks': Number.isFinite(ticks) ? ticks : 0 } as CSSProperties
          return (
            <div className="cartouche__cell" key={pick(reading.label)} data-cartouche-cell="">
              <dt className="cartouche__label label">{pick(reading.label)}</dt>
              <dd className="cartouche__data">
                <span className="cartouche__value">{reading.value}</span>
                <span className="cartouche__ruler" style={style} aria-hidden="true" />
                <span className="cartouche__note label">{pick(reading.note)}</span>
              </dd>
            </div>
          )
        })}

        <div className="cartouche__cell cartouche__cell--source" data-cartouche-cell="">
          <dt className="cartouche__label label">{pick(ui.source)}</dt>
          <dd className="cartouche__data">
            <span className="cartouche__note label">{pick(site.readingsSource)}</span>
          </dd>
        </div>
      </dl>
    </figure>
  )
}
