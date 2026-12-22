import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Heart } from 'lucide-react'
import PointerFingerHint from './PointerFingerHint'
import type { LetterConfig, TypingSpeed } from '../config/personalize'
import { prefersReducedMotion } from './three/geometries'

interface LetterEnvelope3DProps {
  open: boolean
  onToggle: () => void
  onClose: () => void
  letter: LetterConfig
  typingSpeed: TypingSpeed
  replayNonce: number
}

const SPEED_MS: Record<TypingSpeed, number> = {
  gentle: 62,
  natural: 42,
  brisk: 24,
}

/**
 * Interactive 3D wax-sealed envelope that swings open, types the letter live,
 * and auto-closes when the user scrolls up away from it.
 */
export default function LetterEnvelope3D({
  open,
  onToggle,
  onClose,
  letter,
  typingSpeed,
  replayNonce,
}: LetterEnvelope3DProps) {
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const cardRef = useRef<HTMLDivElement>(null)
  const msgStageRef = useRef<HTMLDivElement>(null)
  const openedAtRef = useRef(0)
  const lastScrollYRef = useRef(0)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  const segments = useMemo(() => {
    const paraChars = letter.paragraphs.map((p) => Array.from(p))
    const sigChars = Array.from(letter.signature)
    return { paraChars, sigChars }
  }, [letter])

  const totalChars = useMemo(
    () =>
      segments.paraChars.reduce((sum, arr) => sum + arr.length, 0) +
      segments.sigChars.length,
    [segments],
  )

  const [typedCount, setTypedCount] = useState(0)
  const timerRef = useRef<number | null>(null)
  const isComplete = typedCount >= totalChars

  // Auto-close letter when user scrolls up away from the letter section
  useEffect(() => {
    if (!open) return

    openedAtRef.current = performance.now()
    lastScrollYRef.current = window.scrollY

    const handleScroll = () => {
      const currentY = window.scrollY
      const scrollingUp = currentY < lastScrollYRef.current - 3
      lastScrollYRef.current = currentY

      if (!scrollingUp) return
      if (performance.now() - openedAtRef.current < 850) return

      const card = cardRef.current
      const msg = msgStageRef.current
      if (!card) return

      const cardTop = card.getBoundingClientRect().top
      const msgTop = msg ? msg.getBoundingClientRect().top : cardTop
      const vh = window.innerHeight

      // Close automatically once the user scrolls up so the letter leaves below the viewport
      if (cardTop >= vh - 24 || (msgTop >= vh + 24 && cardTop >= vh * 0.45)) {
        onCloseRef.current()
      }
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [open])

  // Trigger fresh typing animation whenever the envelope opens
  useEffect(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }

    if (!open) {
      setTypedCount(0)
      return
    }

    if (reducedMotion) {
      setTypedCount(totalChars)
      return
    }

    setTypedCount(0)
    let cancelled = false
    let current = 0

    const allChars = [
      ...segments.paraChars.flatMap((chars) => chars),
      ...segments.sigChars,
    ]
    const paraEndOffsets = new Set<number>()
    let running = 0
    for (const p of segments.paraChars) {
      running += p.length
      paraEndOffsets.add(running)
    }

    const baseDelay = SPEED_MS[typingSpeed]

    const tick = () => {
      if (cancelled) return
      if (current >= totalChars) return

      current += 1
      setTypedCount(current)

      if (current >= totalChars) return

      const justTyped = allChars[current - 1] ?? ''
      let delay = baseDelay + Math.random() * (baseDelay * 0.28)

      if (paraEndOffsets.has(current)) {
        delay += 380
      } else if (justTyped === '.' || justTyped === '!' || justTyped === '?') {
        delay += 220
      } else if (justTyped === ',' || justTyped === '\n') {
        delay += 120
      }

      timerRef.current = window.setTimeout(tick, delay)
    }

    timerRef.current = window.setTimeout(tick, 460)

    return () => {
      cancelled = true
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [open, totalChars, segments, typingSpeed, reducedMotion, replayNonce])

  const handleToggle = () => {
    onToggle()
  }

  let remaining = typedCount
  const visibleParagraphs = segments.paraChars.map((chars) => {
    if (remaining <= 0) return ''
    const take = Math.min(chars.length, remaining)
    remaining -= take
    return chars.slice(0, take).join('')
  })

  const visibleSignature =
    remaining > 0 ? segments.sigChars.slice(0, remaining).join('') : ''

  let cursorParagraphIndex = -1
  let cursorOnSignature = false
  if (open && !isComplete) {
    let acc = 0
    for (let i = 0; i < segments.paraChars.length; i++) {
      const len = segments.paraChars[i].length
      if (typedCount <= acc + len) {
        cursorParagraphIndex = i
        break
      }
      acc += len
    }
    if (cursorParagraphIndex === -1) {
      cursorOnSignature = true
    }
  }

  return (
    <div ref={cardRef} className="letter-card">
      <div className="letter-decoration" aria-hidden="true">✿</div>
      <p className="eyebrow">CHAPTER 03 · A SMALL LETTER FOR YOU</p>
      <h2>
        A small letter
        <br />
        for you, <em>Madam! ❤️</em>
      </h2>
      <p className="letter-teaser">
        Some feelings are nicer to read slowly. Tap the wax seal to open your handwritten note.
      </p>

      {/* 3D Interactive Wax-Sealed Envelope */}
      <div className="envelope-3d-scene">
        <motion.div
          className={`envelope-3d ${open ? 'is-open' : ''}`}
          onClick={handleToggle}
          role="button"
          tabIndex={0}
          aria-expanded={open}
          aria-label={open ? 'Close the letter' : 'Open the wax-sealed love letter'}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onToggle()
            }
          }}
          whileHover={open ? undefined : { rotateX: 8, rotateY: -6, y: -6, scale: 1.03 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        >
          <div className="envelope-back" />

          <motion.div
            className="envelope-peek-sheet"
            style={{ z: 6, zIndex: 2 }}
            animate={{
              y: open ? -36 : 0,
              rotateX: open ? -8 : 0,
              opacity: open ? 1 : 0.78,
            }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <span>For Madam ♡</span>
          </motion.div>

          <div className="envelope-pocket-left" />
          <div className="envelope-pocket-right" />
          <div className="envelope-pocket-bottom" />

          <motion.div
            className="envelope-flap-3d"
            style={{ zIndex: open ? 1 : 4 }}
            animate={{
              rotateX: open ? 175 : 0,
              z: open ? 2 : 16,
            }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          />

          <motion.div
            className="wax-seal-3d"
            animate={{
              scale: open ? 0.6 : 1,
              opacity: open ? 0 : 1,
              rotateY: open ? 180 : 0,
              z: open ? 10 : 28,
            }}
            transition={{ duration: 0.45 }}
          >
            <Heart size={18} fill="currentColor" />
          </motion.div>
        </motion.div>
      </div>

      <div className="letter-primary-actions">
        <span className="cta-pointer-wrap">
          <button className="primary-button" onClick={handleToggle}>
            {open ? 'Close the letter' : 'Open your letter'} <ArrowUpRight size={16} />
          </button>
          <PointerFingerHint visible={!open} />
        </span>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={msgStageRef}
            className="letter-message-stage"
            initial={{ opacity: 0, height: 0, rotateX: -28, y: -18 }}
            animate={{ opacity: 1, height: 'auto', rotateX: 0, y: 0 }}
            exit={{ opacity: 0, height: 0, rotateX: -24, y: -14 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="letter-message">
              {visibleParagraphs.map((text, idx) => {
                const showThisPara =
                  text.length > 0 || cursorParagraphIndex === idx
                if (!showThisPara) return null
                return (
                  <p key={idx}>
                    {text}
                    {cursorParagraphIndex === idx && (
                      <span className="typing-cursor" aria-hidden="true" />
                    )}
                  </p>
                )
              })}

              {(visibleSignature.length > 0 || cursorOnSignature) && (
                <p className="letter-sign">
                  {visibleSignature.split('\n').map((line, i, arr) => (
                    <span key={i}>
                      {line}
                      {i < arr.length - 1 && <br />}
                    </span>
                  ))}
                  {cursorOnSignature && (
                    <span className="typing-cursor" aria-hidden="true" />
                  )}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
