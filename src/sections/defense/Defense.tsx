import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { site } from '../../content/site'
import type { DefenseLayerId } from '../../content/site'
import { ui } from '../../ui/copy'
import { FLASH } from '../../lib/palette'
import type { FlashName } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import ChapterFoot from '../../chrome/ChapterFoot'
import './defense.css'

/* ============================================================================
   Defense — chapter 05 on the ink band (v15)
   ----------------------------------------------------------------------------
   The lead names CrowdSec, Wazuh, Warpgate and Authentik. Left: the six
   defense layers as one chain (edge in, backups out), hover/focus/tap to
   light a layer and read its note; the same numbered pipeline as the Lab.
   Right: the four plain-language blocks (crowdsec, wazuh, access, backups).
   No stat counters, no crible: the layers are the instrument.
   ========================================================================== */

const LAYERS = site.defense.layers
const BLOCKS = site.defense.blocks

const LAYER_COLORS: Record<DefenseLayerId, FlashName> = {
  firewall: 'red',
  proxy: 'yellow',
  sso: 'pink',
  bastion: 'cyan',
  siem: 'olive',
  backups: 'blue',
}

const BLOCK_COLORS = [FLASH.blue, FLASH.yellow, FLASH.olive, FLASH.red]
const DEFAULT_LAYER: DefenseLayerId = LAYERS[0]?.id ?? 'firewall'

const pad2 = (value: number) => String(value).padStart(2, '0')

export default function Defense() {
  const { pick } = useLang()
  const [active, setActive] = useState<DefenseLayerId>(DEFAULT_LAYER)

  const layer = LAYERS.find((row) => row.id === active) ?? LAYERS[0]
  const titleLabel = pick(site.defense.title)

  return (
    <section className="chapter chapter--ink defense" id="defense" aria-labelledby="defense-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label">
          <span aria-hidden="true">(</span>
          {titleLabel}
          <span aria-hidden="true">)</span>
        </Reveal>
        <ChapterTitle id="defense-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead">
          <p data-color-scramble>{pick(site.defense.lead)}</p>
        </Reveal>
      </div>

      <div className="defense__stage">
        <div className="defense__chain-wrap">
          <div className="defense__chain-head">
            <p className="label defense__chain-title">{pick(ui.defenseChain)}</p>
            <p className="label defense__chain-hint">{pick(ui.layerHint)}</p>
          </div>

          <ol className="chain">
            {LAYERS.map((row, index) => {
              const on = row.id === active
              return (
                <li className="chain__stop" data-on={on ? 'true' : 'false'} key={row.id}>
                  <span className="chain__num serif">{pad2(index + 1)}</span>
                  <span
                    className="chain__node"
                    aria-hidden="true"
                    style={{ '--glyph': FLASH[LAYER_COLORS[row.id]] } as CSSProperties}
                  />
                  <button
                    type="button"
                    className="chain__row"
                    aria-pressed={on}
                    data-press=""
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch') setActive(row.id)
                    }}
                    onFocus={() => setActive(row.id)}
                    onClick={() => setActive(row.id)}
                  >
                    <span className="chain__label">{pick(row.label)}</span>
                  </button>
                </li>
              )
            })}
          </ol>

          <p className="chain__readout" aria-live="polite" aria-atomic="true">
            <span className="chain__readout-label">{layer ? pick(layer.label) : ''}</span>
            <span className="chain__readout-note">{layer ? pick(layer.note) : ''}</span>
          </p>
        </div>

        <div className="defense__blocks">
          {BLOCKS.map((block, index) => {
            const accent = BLOCK_COLORS[index % BLOCK_COLORS.length]
            return (
              <section className="def-block" key={block.id} aria-labelledby={`def-${block.id}`}>
                <Reveal as="div" block delay={0.12 + index * 0.05}>
                  <p className="def-block__ref label">
                    <span aria-hidden="true">(</span>
                    {pad2(index + 1)} / {pad2(BLOCKS.length)}
                    <span aria-hidden="true">)</span>
                  </p>
                  <h3 className="def-block__title" id={`def-${block.id}`}>
                    <span
                      className="icon-square def-block__sq"
                      aria-hidden="true"
                      style={{ '--glyph': accent } as CSSProperties}
                    />
                    {pick(block.title)}
                  </h3>
                  <p className="def-block__body">{pick(block.body)}</p>
                </Reveal>
              </section>
            )
          })}
        </div>
      </div>

      <ChapterFoot chapter="defense" source={pick(site.defense.source)} />
    </section>
  )
}
