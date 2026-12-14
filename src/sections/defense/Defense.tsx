import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import { dropPercent, formatNumber } from '../../lib/format'
import { ui } from '../../ui/copy'
import { FLASH } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import MetaPairs from '../../ui/MetaPairs'
import StatusStamp from '../../chrome/StatusStamp'
import ChapterFoot from '../../chrome/ChapterFoot'
import NoiseScreen from './NoiseScreen'
import './defense.css'

/* ============================================================================
   Defense — chapter 04 on the ink band
   ----------------------------------------------------------------------------
   Wazuh SIEM named and explained, 14 700 → 2 940 alerts, −80 %, the 100-cell
   crible (toggle 100→20 with Bayer stagger, aria-pressed + aria-live), and
   the four plain-language blocks (wazuh, backups, access, CVE 9.8 stamp).
   ========================================================================== */

const SEC = inventory.security.defense
const BLOCK_COLORS = [FLASH.blue, FLASH.yellow, FLASH.olive, FLASH.red]

export default function Defense() {
  const { pick, lang } = useLang()
  const [filtered, setFiltered] = useState(false)

  const before = formatNumber(SEC.noise.before, lang)
  const after = formatNumber(SEC.noise.after, lang)
  const drop = dropPercent(SEC.noise.before, SEC.noise.after)
  const readout = filtered
    ? `${before} → ${after} ${pick(ui.alerte)} (−${drop} %)`
    : `${before} ${pick(ui.alerte)}`
  const titleLabel = pick(site.defense.title)

  return (
    <section className="chapter chapter--ink defense" id="defense" aria-labelledby="defense-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label"><span aria-hidden="true">(</span>
            {titleLabel}
            <span aria-hidden="true">)</span></Reveal>
        <ChapterTitle id="defense-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead"><p data-color-scramble>{pick(site.defense.lead)}</p></Reveal>
      </div>

      <div className="defense__stage">
        <div className="defense__figures">
          <Reveal as="div" block delay={0.18}>
            <p className="defense__pair" data-color-scramble>
              <span>{before}</span>
              <span className="defense__arrow" aria-hidden="true">
                →
              </span>
              <span className="defense__after">{after}</span>
            </p>
          </Reveal>
          <Reveal as="div" block delay={0.24}>
            <p className="defense__drop">{`−${drop}\u00a0%`}</p>
          </Reveal>
          <MetaPairs
            className="defense__meta"
            revealFrom={0.28}
            items={[
              { label: pick(ui.agents), value: SEC.agents },
              { label: pick(ui.unitTests), value: SEC.noise.tests },
              { label: pick(ui.silentDays), value: SEC.wazuhBlindDays },
            ]}
          />
        </div>

        <div className="defense__instrument">
          <Reveal as="div" block delay={0.2}>
            <NoiseScreen filtered={filtered} onToggle={() => setFiltered((value) => !value)} />
          </Reveal>
          <p className="defense__readout" aria-live="polite" aria-atomic="true">
            {readout}
          </p>
        </div>
      </div>

      <div className="defense__blocks">
        {site.defense.blocks.map((block, index) => {
          const accent = BLOCK_COLORS[index % BLOCK_COLORS.length]
          return (
            <section className="def-block" key={block.id} aria-labelledby={`def-${block.id}`}>
              <Reveal as="div" block delay={0.12 + index * 0.05}>
                <p className="def-block__ref label">
                  <span aria-hidden="true">(</span>
                  {String(index + 1).padStart(2, '0')} / {String(site.defense.blocks.length).padStart(2, '0')}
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
                {block.id === 'cve' ? (
                  <div className="def-block__stamp">
                    <StatusStamp
                      text={`CVSS ${SEC.cve.score} — ${pick(SEC.cve.status)}`}
                      accent={SEC.cve.score}
                    />
                  </div>
                ) : null}
              </Reveal>
            </section>
          )
        })}
      </div>

      <ChapterFoot chapter="defense" source={pick(site.defense.source)} />
    </section>
  )
}
