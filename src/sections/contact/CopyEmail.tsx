import { useEffect, useRef, useState } from 'react'
import { useLang } from '../../lib/i18n'
import { ui } from '../../ui/copy'

type CopyEmailProps = {
  email: string
}

const COPIED_MS = 1400

/** Copy the address; `copié` stays 1.4 s then reverts. The state is announced. */
export default function CopyEmail({ email }: CopyEmailProps) {
  const { pick } = useLang()
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  const confirm = () => {
    setCopied(true)
    if (timer.current !== null) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setCopied(false)
      timer.current = null
    }, COPIED_MS)
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      confirm()
    } catch {
      // Older browsers / denied clipboard: select and copy through a temporary
      // textarea so the button still does its one job.
      try {
        const area = document.createElement('textarea')
        area.value = email
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        area.remove()
        if (ok) confirm()
      } catch {
        /* nothing else to do; the mailto link is still there */
      }
    }
  }

  return (
    <span className="copy">
      <button
        type="button"
        className="copy__btn"
        aria-label={pick(ui.copyEmail)}
        onClick={() => {
          void copy()
        }}
      >
        {copied ? pick(ui.copied) : pick(ui.copy)}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? pick(ui.copied) : ''}
      </span>
    </span>
  )
}
