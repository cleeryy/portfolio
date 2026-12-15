import { Fragment } from 'react'
import type { CSSProperties } from 'react'
import { useLang } from '../../lib/i18n'
import { site } from '../../content/site'
import { chapterRef } from '../../lib/chapters'
import { ui } from '../../ui/copy'
import Reveal from '../../ui/Reveal'
import ChapterFoot from '../../chrome/ChapterFoot'
import './statement.css'

/* ============================================================================
   Statement — chapter 02, the manifesto
   ----------------------------------------------------------------------------
   One continuous editorial paragraph, tokenised by the content layer. Words
   rise out of line masks on scroll (.81s ease-out, 18ms stagger); strong
   words carry weight, five tone words wear their flash colour as a chip and
   the serif italic. Hovering a strong word runs the colour scramble.
   ========================================================================== */

const WORDS = site.statement.words

export default function Statement() {
  const { pick } = useLang()
  const title = pick(site.statement.title)

  return (
    <section className="chapter statement" id="statement" aria-labelledby="statement-title">
      <div className="statement__head">
        <Reveal as="div" block delay={0.02} className="statement__kicker">
          <span className="statement__ref serif" aria-hidden="true">
            {chapterRef('statement')}
          </span>
          <h2 id="statement-title" className="statement__title" aria-label={title}>
            <span aria-hidden="true">(</span>
            {title}
            <span aria-hidden="true">)</span>
          </h2>
        </Reveal>
        <Reveal as="div" block delay={0.08} className="statement__intro-label">
          <p className="label">{pick(ui.statementLead)}</p>
        </Reveal>
      </div>

      <p className="statement__text">
        {WORDS.map((word, index) => {
          const classes = [
            'statement__word',
            word.strong ? 'statement__word--strong' : '',
            word.tone ? `statement__word--tone-${word.tone}` : '',
          ]
            .filter(Boolean)
            .join(' ')
          return (
            <Fragment key={index}>
              <span
                className={classes}
                style={{ '--i': index } as CSSProperties}
                {...(word.strong && !word.tone ? { 'data-color-scramble': '' } : {})}
              >
                <span className="statement__word-in">{pick(word.text)}</span>
              </span>{' '}
            </Fragment>
          )
        })}
      </p>

      {site.statement.source ? (
        <ChapterFoot chapter="statement" source={pick(site.statement.source)} />
      ) : (
        <ChapterFoot chapter="statement" />
      )}
    </section>
  )
}
