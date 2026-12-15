import { Fragment } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { site } from '../../content/site'
import { anchorClick } from '../../lib/anchors'
import Reveal from '../../ui/Reveal'
import Arrow from '../../ui/Arrow'
import ChapterFoot from '../../chrome/ChapterFoot'
import './cover.css'

/* ============================================================================
   Cover — chapter 01, Home template
   ----------------------------------------------------------------------------
   Intro block (label, name H2 serif italic, availability, CTA), four readings
   on the right, giant H1 claim in two sentences (sans, then EB Garamond
   italic) revealed per character, footer. The rope canvas shows behind.
   ========================================================================== */

function HeroWords({ text, startIndex }: { text: string; startIndex: number }) {
  const words = text.trim().split(/\s+/)
  const offsets = words.map((_, wordIndex) =>
    startIndex +
    words.slice(0, wordIndex).reduce((sum, previous) => sum + previous.length + 1, 0),
  )
  return (
    <>
      {words.map((word, wordIndex) => (
        <Fragment key={wordIndex}>
          <span className="hero__word">
            {Array.from(word).map((char, charIndex) => (
              <span
                key={charIndex}
                className="hero__char scramble__char"
                style={{ '--i': offsets[wordIndex] + charIndex } as CSSProperties}
              >
                {char}
              </span>
            ))}
          </span>
          {wordIndex < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </>
  )
}

function splitClaim(claim: string): [string, string] {
  const parts = claim.match(/[^.!?]+[.!?]+/g)?.map((part) => part.trim()) ?? [claim]
  if (parts.length < 2) return [parts[0] ?? claim, '']
  return [parts[0], parts.slice(1).join(' ')]
}

export default function Cover() {
  const { pick } = useLang()
  const claim = pick(site.profile.claim)
  const [first, second] = splitClaim(claim)
  const firstChars = Array.from(first).length
  const coverLabel = pick(site.chapters[0].label)

  return (
    <section className="chapter cover" id="cover" aria-labelledby="cover-title">
      <div className="cover__top">
        <div className="cover__intro">
          <Reveal as="div" block delay={0.05}>
            <p className="label cover__kicker">
              <span aria-hidden="true">(</span>
              {coverLabel}
              <span aria-hidden="true">)</span>
            </p>
          </Reveal>

          <h2 id="cover-title" className="cover__name serif" aria-label={site.profile.name}>
            <Reveal delay={0.12}>
              <span className="cover__name-in">{site.profile.name}</span>
            </Reveal>
          </h2>

          <Reveal as="div" block delay={0.2}>
            <p className="cover__avail">{pick(site.profile.availability.line)}</p>
          </Reveal>

          <Reveal delay={0.28}>
            <a className="rule-link cover__next" href="#statement" onClick={anchorClick('statement')}>
              <span className="swap-rule" aria-hidden="true" />
              <span className="rule-link__label">
                <span className="cover__next-label">{pick(site.statement.title)}</span>
              </span>
              <span className="rule-link__end">
                <Arrow dir="down" />
              </span>
            </a>
          </Reveal>
        </div>

        <div className="cover__readings">
          <dl className="cover__figures" data-color-scramble>
            {site.readings.map((reading, index) => (
              <div
                className="cover__figure"
                key={pick(reading.label)}
                style={{ '--d': `${0.18 + index * 0.05}s` } as CSSProperties}
              >
                <dt className="label">{pick(reading.label)}</dt>
                <dd>
                  <span className="cover__value">{reading.value}</span>
                  <span className="cover__read-note">{pick(reading.note)}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="cover__date label">{pick(site.readingsSource)}</p>
        </div>
      </div>

      <h1 className="cover__claim" id="cover-h1" aria-label={claim}>
        <span className="hero__line" data-scramble="" aria-hidden="true">
          <HeroWords text={first} startIndex={0} />
        </span>
        {second ? (
          <span className="hero__line cover__claim-serif serif" data-scramble="" aria-hidden="true">
            <HeroWords text={second} startIndex={firstChars} />
          </span>
        ) : null}
      </h1>

      <ChapterFoot chapter="cover" />
    </section>
  )
}
