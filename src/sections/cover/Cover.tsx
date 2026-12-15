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
   Cover — chapter 01, Home template (v19)
   ----------------------------------------------------------------------------
   Calmer hero: the name is the loudest thing in the top-left (large Instrument
   Sans 500, two lines), then one short availability line (plus the rhythm as
   a tiny second line) and the `en clair ↓` CTA. The right half is deliberately
   left empty for the future interactive piece. The four readings sit in a
   slim full-width strip just above the giant H1 claim at the bottom; the
   footer, header clock and pink square are untouched, and the pixel trail
   stays in PageFx.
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
  const nameWords = site.profile.name.trim().split(/\s+/)

  // The availability line is two sentences: the ask, then the rhythm. Display
  // the first as the short line, the second as the tiny label under it.
  const availability = pick(site.profile.availability.line).trim()
  const sentenceBreak = availability.indexOf('. ')
  const availabilityMain =
    sentenceBreak > 0 ? availability.slice(0, sentenceBreak + 1) : availability
  const availabilityRhythm =
    sentenceBreak > 0 ? availability.slice(sentenceBreak + 2).trim() : ''

  return (
    <section className="chapter cover" id="cover" aria-labelledby="cover-title">
      <div className="cover__hero">
        <div className="cover__intro">
          <Reveal as="div" block delay={0.05}>
            <p className="label cover__kicker">
              <span aria-hidden="true">(</span>
              {coverLabel}
              <span aria-hidden="true">)</span>
            </p>
          </Reveal>

          <h2 id="cover-title" className="cover__name" aria-label={site.profile.name}>
            <span className="cover__name-lines" aria-hidden="true">
              {nameWords.map((word, index) => (
                <Reveal key={`${word}-${index}`} as="span" block delay={0.12 + index * 0.07}>
                  <span className="cover__name-word">{word}</span>
                </Reveal>
              ))}
            </span>
          </h2>

          <Reveal as="div" block delay={0.22} className="cover__availability">
            <p className="cover__avail">{availabilityMain}</p>
            {availabilityRhythm ? (
              <p className="cover__rhythm label">{availabilityRhythm}</p>
            ) : null}
          </Reveal>

          <Reveal delay={0.3}>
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
      </div>

      <div className="cover__bottom">
        <div className="cover__strip">
          <dl className="cover__figures" data-color-scramble>
            {site.readings.map((reading, index) => (
              <div
                className="cover__figure"
                key={pick(reading.label)}
                style={{ '--d': `${0.18 + index * 0.05}s` } as CSSProperties}
              >
                <dt className="label cover__figure-label">{pick(reading.label)}</dt>
                <dd className="cover__figure-value">
                  <span className="cover__value">{reading.value}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className="cover__date label">{pick(site.readingsSource)}</p>
        </div>

        <h1 className="cover__claim" id="cover-h1" aria-label={claim}>
          <span className="hero__line" data-scramble="" aria-hidden="true">
            <HeroWords text={first} startIndex={0} />
          </span>
          {second ? (
            <span
              className="hero__line cover__claim-serif serif"
              data-scramble=""
              aria-hidden="true"
            >
              <HeroWords text={second} startIndex={firstChars} />
            </span>
          ) : null}
        </h1>
      </div>

      <ChapterFoot chapter="cover" />
    </section>
  )
}
