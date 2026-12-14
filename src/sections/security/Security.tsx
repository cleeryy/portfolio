import { useLayoutEffect, useRef, useState } from 'react'
import { useLang } from '../../lib/i18n'
import { initSectionRig } from '../../lib/reveal'
import { chapterRef } from '../../lib/chapters'
import { dropPercent, formatNumber, slashDate } from '../../lib/format'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import SplitText from '../../ui/SplitText'
import { ui } from '../../ui/copy'
import SourceLine from '../../chrome/SourceLine'
import StatusStamp from '../../chrome/StatusStamp'
import NoiseScreen from './NoiseScreen'
import './security.css'

/* ============================================================================
   Security — chapter 03, the only dark band
   ----------------------------------------------------------------------------
   Offense (6 col): four registry lines — TryHackMe with its reading date, the
   eight real writeup links, CPTS in progress / exam not passed, THCon 2025.
   Defense (6 col): the crible first, then 14 700 → 2 940, −80 %, 5/5 tests,
   28 agents, the 14-day blind line and the CVSS 9.8 interim-mitigation stamp.

   The band is cut clean at top and bottom; the two columns are divided by a
   `--deep-2` rule with a registration cross at its centre. On a phone the
   offense comes first, then the defense, crible at 240 px.
   ========================================================================== */

export default function Security() {
  const { pick, lang } = useLang()
  const rootRef = useRef<HTMLElement | null>(null)
  const [filtered, setFiltered] = useState(false)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const rig = initSectionRig(root)
    return () => rig.dispose()
  }, [])

  const block = inventory.security
  const offense = block.offense
  const defense = block.defense
  const labels = site.security.labels
  const noise = defense.noise

  const beforeText = formatNumber(noise.before, lang)
  const afterText = formatNumber(noise.after, lang)
  const drop = dropPercent(noise.before, noise.after)
  const percentSpace = lang === 'fr' ? '\u00a0%' : '%'

  const cptsWord = pick(ui.inProgress)
  const cptsStamp = `${pick(labels.cpts)} — ${cptsWord}`
  const cveStamp = pick(site.security.cveStamp)
  const cveWord = pick(ui.provisional)

  return (
    <section
      className="chapter on-deep sec"
      id="security"
      aria-labelledby="security-title"
      ref={rootRef}
    >
      <span className="rig-tick" data-rig-tick="" aria-hidden="true" />

      <div className="chapter__inner">
        <header className="chapter__head">
          <p className="chapter__ref label" data-rig-ref="">
            {chapterRef('security')}
          </p>
          <SplitText
            as="h2"
            id="security-title"
            className="chapter__title"
            text={pick(site.security.title)}
          />
          <p className="chapter__lead" data-reveal-block="">
            {pick(site.security.lead)}
          </p>
          <div className="sec__stamp" data-reveal-instrument="">
            <StatusStamp text={cptsStamp} accent={cptsWord} />
          </div>
        </header>

        <div className="sec__cols">
          <span className="sec__cross" aria-hidden="true" />

          <div className="sec__col sec__offense">
            <p className="sec__col-label label">{pick(labels.offense)}</p>

            <dl className="reg">
              <div className="reg__row">
                <dt className="reg__label label">{pick(labels.rank)}</dt>
                <dd className="reg__value">
                  <a
                    className="reg__link reg__rank"
                    href={offense.thm.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {offense.thm.rank}
                  </a>
                  <span className="reg__note label">
                    {`${pick({ en: 'read', fr: 'relevé le' })} ${slashDate(block.rankAsOf)}`}
                  </span>
                </dd>
              </div>

              <div className="reg__row">
                <dt className="reg__label label">{pick(labels.writeups)}</dt>
                <dd className="reg__value">
                  <ul className="writeups">
                    {offense.writeups.map((writeup) => (
                      <li className="writeup" key={writeup.href}>
                        <a
                          className="reg__link writeup__link"
                          href={writeup.href}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <span className="writeup__title">{writeup.title}</span>
                          <span className="writeup__subject">{pick(writeup.subject)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>

              <div className="reg__row">
                <dt className="reg__label label">{pick(labels.cpts)}</dt>
                <dd className="reg__value">
                  <a
                    className="reg__link"
                    href={offense.cpts.href}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {pick(offense.cpts.status)}
                  </a>
                </dd>
              </div>

              <div className="reg__row">
                <dt className="reg__label label">{pick(labels.ctf)}</dt>
                <dd className="reg__value">
                  <a className="reg__link" href={offense.ctf.href} target="_blank" rel="noreferrer">
                    {pick(offense.ctf.note)}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="sec__col sec__defense">
            <p className="sec__col-label label">{pick(labels.defense)}</p>

            <NoiseScreen filtered={filtered} onToggle={() => setFiltered((value) => !value)} />

            <p className="sr-only" aria-live="polite">
              {filtered
                ? `${beforeText} → ${afterText} ${pick(ui.alerte)}, −${drop}${percentSpace}`
                : `${beforeText} ${pick(ui.alerte)}`}
            </p>

            <div className="sec__noise">
              <p className="sec__noise-label label">{pick(labels.noise)}</p>
              <p className="sec__noise-pair">
                <span>{beforeText}</span>
                <span className="sec__arrow" aria-hidden="true">
                  →
                </span>
                <span className="sec__noise-after">{afterText}</span>
                <span className="sec__noise-drop">{`−${drop}${percentSpace}`}</span>
              </p>
            </div>

            <dl className="sec__mini">
              <div className="sec__mini-item">
                <dt className="label">{pick(labels.tests)}</dt>
                <dd>{noise.tests}</dd>
              </div>
              <div className="sec__mini-item">
                <dt className="label">{pick(labels.agents)}</dt>
                <dd>{defense.agents}</dd>
              </div>
            </dl>

            <p className="sec__note">{pick(site.security.noiseNote)}</p>

            <p className="sec__blind">
              <span className="label sec__blind-label">{pick(labels.blind)}</span>
              {pick(site.security.blindLine)}
            </p>

            <div className="sec__cve">
              <StatusStamp text={cveStamp} accent={cveWord} />
              <p className="sec__cve-status">{pick(defense.cve.status)}</p>
              <p className="sec__cve-scope mono">{pick(defense.cve.scope)}</p>
            </div>
          </div>
        </div>

        <SourceLine text={pick(site.security.source)} />
      </div>
    </section>
  )
}
