import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { inventory } from '../../content/inventory'
import { site } from '../../content/site'
import { formatNumber } from '../../lib/format'
import { ui } from '../../ui/copy'
import { FLASH, flashAt } from '../../lib/palette'
import Reveal from '../../ui/Reveal'
import ChapterTitle from '../../ui/ChapterTitle'
import MetaPairs from '../../ui/MetaPairs'
import RuleLink from '../../ui/RuleLink'
import Arrow from '../../ui/Arrow'
import ChapterFoot from '../../chrome/ChapterFoot'
import './practice.css'

/* ============================================================================
   Practice — chapter 05: THM top 2 %, 8 writeups, THCon 2025, CPTS
   ----------------------------------------------------------------------------
   Giant "top 2 %" + serif TryHackMe + dated reading on the left, the 8 real
   writeup links as an index on the right, then the CTF and CPTS blocks.
   ========================================================================== */

const OFFENSE = inventory.security.offense
const THM = OFFENSE.thm
const WRITEUPS = OFFENSE.writeups
const CTF = OFFENSE.ctf
const CPTS = OFFENSE.cpts

export default function Practice() {
  const { pick, lang } = useLang()
  const labels = site.practice.labels
  const titleLabel = pick(site.practice.title)
  const writeupCount = WRITEUPS.length

  return (
    <section className="chapter practice" id="practice" aria-labelledby="practice-title">
      <div className="chapter__head">
        <Reveal as="div" block delay={0.02} className="chapter__label label"><span aria-hidden="true">(</span>
            {titleLabel}
            <span aria-hidden="true">)</span></Reveal>
        <ChapterTitle id="practice-title" text={titleLabel} />
        <Reveal as="div" block delay={0.14} className="chapter__lead"><p data-color-scramble>{pick(site.practice.lead)}</p></Reveal>
      </div>

      <div className="practice__grid">
        <div className="practice__rank">
          <Reveal as="div" block delay={0.18}>
            <p className="practice__rankline">
              <span className="practice__top label">{pick(ui.top)}</span>
              <span className="practice__percent" data-color-scramble>
                {`${formatNumber(THM.percent, lang)}\u00a0%`}
              </span>
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <a
              className="practice__name serif"
              href={THM.href}
              target="_blank"
              rel="noreferrer"
              data-press=""
            >
              {pick(labels.rank)}
              <Arrow dir="external" />
            </a>
          </Reveal>
          <Reveal as="div" block delay={0.28}>
            <p className="practice__date label">{pick(labels.readOn)}</p>
          </Reveal>
          <MetaPairs
            className="practice__meta"
            revealFrom={0.3}
            items={[
              { label: pick(labels.streak), value: THM.streakDays ?? 0 },
              { label: pick(labels.events), value: THM.events ?? 0 },
            ]}
          />
        </div>

        <div className="practice__list">
          <Reveal as="div" block delay={0.2}>
            <p className="practice__list-label label">{`${writeupCount} ${pick(labels.writeups)}`}</p>
          </Reveal>
          <ul className="writeups">
            {WRITEUPS.map((writeup, index) => {
              const accent = FLASH[flashAt(index)]
              const eventLabel = writeup.event === 'cbc-2025' ? pick(ui.cbc) : pick(ui.thcon)
              return (
                <li key={writeup.href}>
                  <a
                    className="writeup"
                    href={writeup.href}
                    target="_blank"
                    rel="noreferrer"
                    data-press=""
                    style={{ '--i': index } as CSSProperties}
                  >
                    <span className="writeup__index serif">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="writeup__glyph"
                      aria-hidden="true"
                      style={{ '--glyph': accent } as CSSProperties}
                    />
                    <span className="writeup__body">
                      <span className="writeup__title">{writeup.title}</span>
                      <span className="writeup__subject serif">{pick(writeup.subject)}</span>
                    </span>
                    <span className="writeup__side">
                      <span className="writeup__event label">{eventLabel}</span>
                      <Arrow dir="external" />
                    </span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      <div className="practice__extras">
        <section className="practice__block" aria-labelledby="practice-ctf">
          <Reveal as="div" block delay={0.1}>
            <p className="practice__block-ref label">
              <span aria-hidden="true">(</span>
              {pick(labels.ctf)}
              <span aria-hidden="true">)</span>
            </p>
            <h3 className="practice__block-title" id="practice-ctf">
              <span
                className="icon-square"
                aria-hidden="true"
                style={{ '--glyph': FLASH.yellow } as CSSProperties}
              />
              {CTF.name}
            </h3>
            <p className="practice__block-body">{pick(CTF.note)}</p>
            <RuleLink href={CTF.href} external dir="external">
              {pick(ui.readWriteup)}
            </RuleLink>
          </Reveal>
        </section>

        <section className="practice__block" aria-labelledby="practice-cpts">
          <Reveal as="div" block delay={0.16}>
            <p className="practice__block-ref label">
              <span aria-hidden="true">(</span>
              {pick(ui.cpts)}
              <span aria-hidden="true">)</span>
            </p>
            <h3 className="practice__block-title" id="practice-cpts">
              <span
                className="icon-square"
                aria-hidden="true"
                style={{ '--glyph': FLASH.pink } as CSSProperties}
              />
              {pick(ui.cpts)}
            </h3>
            <p className="practice__block-body">{pick(CPTS.status)}</p>
            <RuleLink href={CPTS.href} external dir="external">
              {pick(ui.academy)}
            </RuleLink>
          </Reveal>
        </section>
      </div>

      <ChapterFoot chapter="practice" source={pick(site.practice.source)} />
    </section>
  )
}
