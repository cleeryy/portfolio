import { useState } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import type { Bi } from '../../lib/i18n'
import { site } from '../../content/site'
import type { DefenseLayerId } from '../../content/site'
import { inventory } from '../../content/inventory'
import { defenseLeadV2 } from '../../content/v2'
import { formatNumber, slashDate } from '../../lib/format'
import { ui } from '../../ui/copy'
import { FLASH } from '../../lib/palette'
import type { FlashName } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import ChapterFoot from '../../chrome/ChapterFoot'
import './v2-defense.css'

/* ============================================================================
   V2Defense — chapter 05 on /v2 (ink band, compact & visual)
   ----------------------------------------------------------------------------
   Same six-layer chain as Home (interactive: hover/focus/tap sets the active
   layer, aria-pressed, polite readout) and four compact cards instead of the
   long paragraphs. Every figure comes from the inventory:
   - CrowdSec: scanners blocked at the firewall, Caddy, VPS (no number);
   - Wazuh: inventory.security.defense.agents;
   - Warpgate + Authentik: inventory.identity.ssoApps behind SSO, one SSH door;
   - PBS: off-site encrypted copy size, one tested restore + date from backups.
   ========================================================================== */

const LAYERS = site.defense.layers

const LAYER_COLORS: Record<DefenseLayerId, FlashName> = {
  firewall: 'red',
  proxy: 'yellow',
  sso: 'pink',
  bastion: 'cyan',
  siem: 'olive',
  backups: 'blue',
}

const DEFAULT_LAYER: DefenseLayerId = LAYERS[0]?.id ?? 'firewall'
const pad2 = (value: number) => String(value).padStart(2, '0')

const COPY = {
  scanners: { en: 'scanners blocked', fr: 'scanners bloqués' } as Bi,
  crowdsecLine: { en: 'at the firewall, on Caddy, on the VPS.', fr: 'au pare-feu, sur Caddy, sur le VPS.' } as Bi,
  agents: { en: 'agents', fr: 'agents' } as Bi,
  wazuhLine: {
    en: 'collect the logs, fire the alerts.',
    fr: 'collectent les journaux, déclenchent les alertes.',
  } as Bi,
  sshDoor: { en: '1 SSH door', fr: '1 porte SSH' } as Bi,
  ssoLine: {
    en: `${formatNumber(inventory.identity.ssoApps, 'en')} applications behind single sign-on.`,
    fr: `${formatNumber(inventory.identity.ssoApps, 'fr')} applications derrière la connexion unique.`,
  } as Bi,
  pbsTitle: { en: 'Proxmox Backup Server', fr: 'Proxmox Backup Server' } as Bi,
  pbsLine: {
    en: 'every night, encrypted off-site copy.',
    fr: 'chaque nuit, copie chiffrée hors site.',
  } as Bi,
} as const

export default function V2Defense() {
  const { pick, lang } = useLang()
  const [active, setActive] = useState<DefenseLayerId>(DEFAULT_LAYER)

  const layer = LAYERS.find((row) => row.id === active) ?? LAYERS[0]
  const titleLabel = pick(site.defense.title)
  const agents = inventory.security.defense.agents
  const backups = inventory.backups
  const restoreOn = slashDate(backups.lastRestore)
  const offsite = `${formatNumber(backups.offsite.gigabytes, lang)} ${lang === 'fr' ? 'Go' : 'GB'}`
  const restoreCount = backups.restores
  const restoreLine =
    lang === 'fr'
      ? `${restoreCount} restauration${restoreCount > 1 ? 's' : ''} testée${restoreCount > 1 ? 's' : ''} le ${restoreOn}.`
      : `${restoreCount} restore${restoreCount > 1 ? 's' : ''} tested on ${restoreOn}.`

  const cards: Array<{ id: string; accent: FlashName; title: string; figure: string; line: string }> = [
    {
      id: 'crowdsec',
      accent: 'yellow',
      title: 'CrowdSec',
      figure: pick(COPY.scanners),
      line: pick(COPY.crowdsecLine),
    },
    {
      id: 'wazuh',
      accent: 'olive',
      title: 'Wazuh · SIEM',
      figure: `${formatNumber(agents, lang)} ${pick(COPY.agents)}`,
      line: pick(COPY.wazuhLine),
    },
    {
      id: 'access',
      accent: 'pink',
      title: 'Warpgate + Authentik',
      figure: pick(COPY.sshDoor),
      line: pick(COPY.ssoLine),
    },
    {
      id: 'backups',
      accent: 'blue',
      title: pick(COPY.pbsTitle),
      figure: offsite,
      line: `${pick(COPY.pbsLine)} ${restoreLine}`,
    },
  ]

  return (
    <section className="chapter chapter--ink v2def" id="defense" aria-labelledby="defense-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label">
          <span aria-hidden="true">(</span>
          {titleLabel}
          <span aria-hidden="true">)</span>
        </Reveal>
        <ChapterTitle id="defense-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead">
          <p data-color-scramble>{pick(defenseLeadV2)}</p>
        </Reveal>
      </div>

      <div className="v2def__stage">
        <div className="v2def__chain-wrap">
          <div className="v2def__chain-head">
            <p className="label v2def__chain-title">{pick(ui.defenseChain)}</p>
            <p className="label v2def__chain-hint">{pick(ui.layerHint)}</p>
          </div>

          <ol className="v2def__chain">
            {LAYERS.map((row, index) => {
              const on = row.id === active
              return (
                <li className="v2def__layer" data-on={on ? 'true' : 'false'} key={row.id}>
                  <span className="v2def__num serif">{pad2(index + 1)}</span>
                  <span
                    className="v2def__node"
                    aria-hidden="true"
                    style={{ '--glyph': FLASH[LAYER_COLORS[row.id]] } as CSSProperties}
                  />
                  <button
                    type="button"
                    className="v2def__layer-btn"
                    aria-pressed={on}
                    data-press=""
                    onPointerEnter={(event) => {
                      if (event.pointerType !== 'touch') setActive(row.id)
                    }}
                    onFocus={() => setActive(row.id)}
                    onClick={() => setActive(row.id)}
                  >
                    <span className="v2def__layer-label">{pick(row.label)}</span>
                  </button>
                </li>
              )
            })}
          </ol>

          <p className="v2def__readout" aria-live="polite" aria-atomic="true">
            <span className="v2def__readout-label">{layer ? pick(layer.label) : ''}</span>
            <span className="v2def__readout-note">{layer ? pick(layer.note) : ''}</span>
          </p>
        </div>

        <div className="v2def__cards">
          {cards.map((card, index) => (
            <article
              className="v2def__card"
              key={card.id}
              aria-labelledby={`v2def-${card.id}`}
              style={{ '--glyph': FLASH[card.accent] } as CSSProperties}
            >
              <Reveal as="div" block delay={0.1 + index * 0.05}>
                <header className="v2def__card-head">
                  <span className="icon-square v2def__sq" aria-hidden="true" />
                  <h3 className="v2def__card-title" id={`v2def-${card.id}`}>
                    {card.title}
                  </h3>
                </header>
                <p className="v2def__figure">{card.figure}</p>
                <p className="v2def__line">{card.line}</p>
              </Reveal>
            </article>
          ))}
        </div>
      </div>

      <ChapterFoot chapter="defense" />
    </section>
  )
}
